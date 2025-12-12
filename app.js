/**
 * 视频打卡应用主逻辑
 */

// 自动检测API地址（使用当前页面的协议和主机）
const API_BASE_URL = `${window.location.protocol}//${window.location.host}/api`;

class VideoCheckIn {
    constructor() {
        this.videoPlayer = document.getElementById('videoPlayer');
        this.viewerCountEl = document.getElementById('viewerCount');
        this.statusMessageEl = document.getElementById('statusMessage');
        this.watchStatusEl = document.getElementById('watchStatus');
        
        this.deviceFingerprint = DeviceFingerprint.getOrCreate();
        this.hasWatched = false;
        this.watchStartTime = null;
        this.minWatchDuration = 0.8; // 至少观看80%的视频才算完成
        
        this.init();
    }

    async init() {
        // 检查是否已经观看过
        await this.checkWatchStatus();
        
        // 加载观看人数
        await this.updateViewerCount();
        
        // 设置视频事件监听
        this.setupVideoListeners();
        
        // 定期更新观看人数
        setInterval(() => this.updateViewerCount(), 5000); // 每5秒更新一次
    }

    /**
     * 检查观看状态
     */
    async checkWatchStatus() {
        try {
            const response = await fetch(`${API_BASE_URL}/check-status`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fingerprint: this.deviceFingerprint
                })
            });

            const data = await response.json();
            
            if (data.hasWatched) {
                this.hasWatched = true;
                this.updateWatchStatusUI('completed', '✓ 您已完成打卡');
            }
        } catch (error) {
            console.error('检查观看状态失败:', error);
        }
    }

    /**
     * 设置视频事件监听
     */
    setupVideoListeners() {
        let maxWatchedTime = 0; // 记录观看的最大时间点
        let hasStartedWatching = false;

        // 播放开始
        this.videoPlayer.addEventListener('play', () => {
            hasStartedWatching = true;
            this.watchStartTime = Date.now();
            this.updateWatchStatusUI('watching', '▶ 正在观看...');
            console.log('视频开始播放');
        });

        // 时间更新 - 跟踪观看进度
        this.videoPlayer.addEventListener('timeupdate', () => {
            if (this.videoPlayer.currentTime > maxWatchedTime) {
                maxWatchedTime = this.videoPlayer.currentTime;
            }
        });

        // 视频结束
        this.videoPlayer.addEventListener('ended', async () => {
            console.log('视频播放结束');
            console.log('最大观看时间:', maxWatchedTime);
            console.log('视频总时长:', this.videoPlayer.duration);
            console.log('是否已观看过:', this.hasWatched);
            
            if (this.hasWatched) {
                console.log('已经观看过，跳过记录');
                return;
            }

            // 计算观看比例
            const videoDuration = this.videoPlayer.duration;
            if (!videoDuration || videoDuration === 0) {
                console.error('无法获取视频时长');
                this.showMessage('无法获取视频信息，请刷新重试', 'error');
                return;
            }

            const watchPercentage = maxWatchedTime / videoDuration;
            console.log('观看比例:', (watchPercentage * 100).toFixed(2) + '%');
            console.log('要求观看比例:', (this.minWatchDuration * 100).toFixed(2) + '%');

            // 如果观看了至少80%或者视频播放完成，就记录
            if (watchPercentage >= this.minWatchDuration || hasStartedWatching) {
                console.log('满足观看要求，开始记录...');
                await this.recordWatch();
            } else {
                console.log('观看时长不足，未达到要求');
                this.showMessage('请完整观看视频以完成打卡', 'error');
            }
        });

        // 视频加载完成
        this.videoPlayer.addEventListener('loadedmetadata', () => {
            maxWatchedTime = 0;
            hasStartedWatching = false;
            console.log('视频元数据加载完成，时长:', this.videoPlayer.duration);
        });
    }

    /**
     * 记录观看
     */
    async recordWatch() {
        try {
            console.log('发送观看记录请求...');
            console.log('设备指纹:', this.deviceFingerprint);
            
            const response = await fetch(`${API_BASE_URL}/record-watch`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fingerprint: this.deviceFingerprint,
                    timestamp: new Date().toISOString(),
                    userAgent: navigator.userAgent,
                    watchDuration: this.videoPlayer.duration
                })
            });

            console.log('服务器响应状态:', response.status);
            const data = await response.json();
            console.log('服务器响应数据:', data);

            if (data.success) {
                this.hasWatched = true;
                this.updateWatchStatusUI('completed', '✓ 打卡成功！');
                this.showMessage('打卡成功！', 'success');
                // 立即更新观看人数
                await this.updateViewerCount();
                console.log('打卡成功，观看人数已更新');
            } else {
                console.error('打卡失败:', data.message);
                this.showMessage(data.message || '打卡失败，请重试', 'error');
            }
        } catch (error) {
            console.error('记录观看失败:', error);
            this.showMessage('网络错误，请检查连接', 'error');
        }
    }

    /**
     * 更新观看人数
     */
    async updateViewerCount() {
        try {
            const response = await fetch(`${API_BASE_URL}/viewer-count`);
            const data = await response.json();
            
            console.log('观看人数数据:', data);
            
            if (data.count !== undefined) {
                this.viewerCountEl.textContent = data.count;
                console.log('观看人数已更新为:', data.count);
            }
        } catch (error) {
            console.error('获取观看人数失败:', error);
            this.viewerCountEl.textContent = '--';
        }
    }

    /**
     * 更新观看状态UI
     */
    updateWatchStatusUI(status, text) {
        this.watchStatusEl.className = `watch-status ${status}`;
        this.watchStatusEl.querySelector('.status-text').textContent = text;
        
        const iconMap = {
            'completed': '✓',
            'watching': '▶',
            'default': '⏳'
        };
        this.watchStatusEl.querySelector('.status-icon').textContent = iconMap[status] || iconMap.default;
    }

    /**
     * 显示消息
     */
    showMessage(message, type = 'info') {
        this.statusMessageEl.textContent = message;
        this.statusMessageEl.className = `status-message ${type}`;
        
        setTimeout(() => {
            this.statusMessageEl.style.display = 'none';
        }, 3000);
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    new VideoCheckIn();
});

