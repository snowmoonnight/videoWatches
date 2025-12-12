# 视频打卡网站

一个简单的视频打卡网站，可以播放视频并统计观看人数，确保每个用户只能被计数一次。

## 功能特点

- 📹 视频播放功能
- 👥 实时观看人数统计
- 🔒 唯一性检查机制（防止重复计数）
- 📱 响应式设计，支持移动端
- 🎨 现代化UI界面

## 唯一性检查机制

系统使用多重机制确保每个用户只能被计数一次：

1. **设备指纹识别**
   - User-Agent
   - 屏幕分辨率
   - 时区信息
   - 硬件信息
   - Canvas 指纹
   - WebGL 指纹

2. **本地存储标记**
   - LocalStorage 持久化存储
   - Cookie 双重标记

3. **后端验证**
   - 设备指纹验证
   - IP地址记录（辅助验证）
   - 时间戳记录

## 安装和运行

### 1. 安装依赖

```bash
npm install
```

### 2. 准备视频文件

将您的视频文件命名为 `video.mp4` 并放在项目根目录，或者修改 `index.html` 中的视频路径。

### 3. 启动服务器

```bash
npm start
```

或者使用开发模式（自动重启）：

```bash
npm run dev
```

### 4. 访问网站

打开浏览器访问：`http://localhost:3000`

注意：由于需要后端API支持，请确保服务器正在运行。

## 项目结构

```
视频打卡网站/
├── index.html          # 主页面
├── style.css           # 样式文件
├── app.js              # 前端主逻辑
├── fingerprint.js      # 设备指纹生成
├── server.js           # 后端服务器
├── package.json        # 项目配置
├── watch_records.json  # 观看记录（自动生成）
└── README.md           # 说明文档
```

## API 接口

### POST /api/check-status
检查用户是否已经观看过

**请求体：**
```json
{
  "fingerprint": "设备指纹"
}
```

**响应：**
```json
{
  "hasWatched": true/false
}
```

### POST /api/record-watch
记录用户观看

**请求体：**
```json
{
  "fingerprint": "设备指纹",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "userAgent": "浏览器信息",
  "watchDuration": 120
}
```

**响应：**
```json
{
  "success": true,
  "message": "打卡成功",
  "count": 10
}
```

### GET /api/viewer-count
获取观看人数

**响应：**
```json
{
  "count": 10,
  "total": 10
}
```

### GET /api/stats
获取详细统计信息（管理用）

## 注意事项

1. **视频文件**：确保视频文件路径正确，支持 MP4 格式
2. **观看要求**：用户需要观看至少 80% 的视频才能完成打卡
3. **唯一性限制**：同一设备只能打卡一次（基于设备指纹）
4. **数据存储**：观看记录存储在 `watch_records.json` 文件中

## 技术栈

- 前端：HTML5, CSS3, JavaScript (ES6+)
- 后端：Node.js, Express
- 存储：JSON 文件（可替换为数据库）

## 扩展建议

- 使用数据库（如 MongoDB、MySQL）替代 JSON 文件存储
- 添加用户登录系统，提高唯一性准确性
- 添加视频进度条显示
- 添加观看历史记录
- 添加管理后台

## 许可证

MIT

