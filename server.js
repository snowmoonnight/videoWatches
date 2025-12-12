/**
 * 后端服务器
 * 处理观看记录和统计
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'watch_records.json');

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // 提供静态文件（HTML、CSS、JS等）

// 确保数据文件存在
async function ensureDataFile() {
    try {
        await fs.access(DATA_FILE);
    } catch {
        await fs.writeFile(DATA_FILE, JSON.stringify([]), 'utf8');
    }
}

// 读取观看记录
async function readRecords() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('读取记录失败:', error);
        return [];
    }
}

// 写入观看记录
async function writeRecords(records) {
    try {
        await fs.writeFile(DATA_FILE, JSON.stringify(records, null, 2), 'utf8');
    } catch (error) {
        console.error('写入记录失败:', error);
        throw error;
    }
}

// 获取客户端IP地址
function getClientIP(req) {
    return req.headers['x-forwarded-for']?.split(',')[0] || 
           req.headers['x-real-ip'] || 
           req.connection.remoteAddress || 
           req.socket.remoteAddress ||
           'unknown';
}

// 获取本机IP地址
function getLocalIPAddress() {
    const interfaces = os.networkInterfaces();
    const addresses = [];
    
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // 跳过内部（即127.0.0.1）和非IPv4地址
            if (iface.family === 'IPv4' && !iface.internal) {
                addresses.push({
                    name: name,
                    address: iface.address
                });
            }
        }
    }
    
    return addresses;
}

// API: 检查观看状态
app.post('/api/check-status', async (req, res) => {
    try {
        const { fingerprint } = req.body;
        
        if (!fingerprint) {
            return res.status(400).json({ error: '缺少设备指纹' });
        }

        const records = await readRecords();
        const hasWatched = records.some(record => record.fingerprint === fingerprint);

        res.json({ hasWatched });
    } catch (error) {
        console.error('检查状态错误:', error);
        res.status(500).json({ error: '服务器错误' });
    }
});

// API: 记录观看
app.post('/api/record-watch', async (req, res) => {
    try {
        const { fingerprint, timestamp, userAgent, watchDuration } = req.body;
        const clientIP = getClientIP(req);

        if (!fingerprint) {
            return res.status(400).json({ error: '缺少设备指纹' });
        }

        const records = await readRecords();

        // 检查是否已经观看过（基于设备指纹）
        const existingRecord = records.find(record => record.fingerprint === fingerprint);
        
        if (existingRecord) {
            return res.json({ 
                success: false, 
                message: '您已经完成过打卡了' 
            });
        }

        // 添加新记录
        const newRecord = {
            fingerprint,
            ip: clientIP,
            userAgent: userAgent || req.headers['user-agent'],
            timestamp: timestamp || new Date().toISOString(),
            watchDuration: watchDuration || 0
        };

        records.push(newRecord);
        await writeRecords(records);

        console.log(`新观看记录: ${fingerprint.substring(0, 8)}... (IP: ${clientIP})`);

        res.json({ 
            success: true, 
            message: '打卡成功',
            count: records.length 
        });
    } catch (error) {
        console.error('记录观看错误:', error);
        res.status(500).json({ error: '服务器错误' });
    }
});

// API: 获取观看人数
app.get('/api/viewer-count', async (req, res) => {
    try {
        const records = await readRecords();
        
        // 去重：基于设备指纹统计唯一观看者
        const uniqueViewers = new Set(records.map(record => record.fingerprint));
        
        res.json({ 
            count: uniqueViewers.size,
            total: records.length 
        });
    } catch (error) {
        console.error('获取观看人数错误:', error);
        res.status(500).json({ error: '服务器错误' });
    }
});

// API: 获取详细统计（可选，用于管理）
app.get('/api/stats', async (req, res) => {
    try {
        const records = await readRecords();
        const uniqueViewers = new Set(records.map(record => record.fingerprint));
        
        // 按IP统计
        const ipCounts = {};
        records.forEach(record => {
            ipCounts[record.ip] = (ipCounts[record.ip] || 0) + 1;
        });

        res.json({
            totalRecords: records.length,
            uniqueViewers: uniqueViewers.size,
            ipStatistics: ipCounts,
            recentRecords: records.slice(-10).reverse() // 最近10条记录
        });
    } catch (error) {
        console.error('获取统计错误:', error);
        res.status(500).json({ error: '服务器错误' });
    }
});

// 启动服务器
async function startServer() {
    await ensureDataFile();
    
    // 监听所有网络接口（0.0.0.0），允许局域网访问
    app.listen(PORT, '0.0.0.0', () => {
        const localIPs = getLocalIPAddress();
        
        console.log('\n========================================');
        console.log('🚀 服务器已启动！');
        console.log('========================================\n');
        
        console.log('📍 本地访问地址:');
        console.log(`   http://localhost:${PORT}`);
        console.log(`   http://127.0.0.1:${PORT}\n`);
        
        if (localIPs.length > 0) {
            console.log('🌐 局域网访问地址（其他设备和移动设备可用）:');
            localIPs.forEach(({ name, address }) => {
                console.log(`   http://${address}:${PORT}  (${name})`);
            });
            console.log('');
        } else {
            console.log('⚠️  未检测到局域网IP地址');
            console.log('   请确保设备已连接到网络\n');
        }
        
        console.log('📡 API 端点:');
        console.log(`   POST /api/check-status - 检查观看状态`);
        console.log(`   POST /api/record-watch - 记录观看`);
        console.log(`   GET  /api/viewer-count - 获取观看人数`);
        console.log(`   GET  /api/stats - 获取详细统计`);
        console.log('\n========================================\n');
        
        console.log('💡 提示:');
        console.log('   - 确保防火墙允许端口 ' + PORT + ' 的访问');
        console.log('   - 移动设备需要与服务器在同一局域网');
        console.log('   - 如需外网访问，请配置端口转发或使用内网穿透工具\n');
    });
}

startServer().catch(console.error);

