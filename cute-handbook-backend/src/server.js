const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const path = require('path');

// 加载环境变量
dotenv.config();

// 导入路由
const userRoutes = require('../routes/user');
const notebookRoutes = require('../routes/notebook');
const friendRoutes = require('../routes/friend');
const coupleRoutes = require('../routes/couple');
const skinRoutes = require('../routes/skin');
const materialRoutes = require('../routes/material');
const notificationRoutes = require('../routes/notification');

// 导入数据库连接
const db = require('../config/database');

// 创建Express应用
const app = express();

// 配置中间件
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static(path.join(__dirname, '../public')));

// 配置限流
const limiter = rateLimit({
  windowMs: process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000,
  max: process.env.RATE_LIMIT_MAX || 100,
  message: {
    code: 429,
    message: '操作太频繁啦～休息一下🥺',
    success: false
  }
});
app.use(limiter);

// 健康检查路由
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: '服务器运行正常✨',
    timestamp: new Date().toISOString()
  });
});

// 注册路由
app.use('/api/users', userRoutes);
app.use('/api/notebooks', notebookRoutes);
app.use('/api/friends', friendRoutes);
app.use('/api/couple', coupleRoutes);
app.use('/api/skins', skinRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/notifications', notificationRoutes);

// 404处理
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: '哎呀，找不到这个接口呢～🥺',
    path: req.originalUrl
  });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('服务器错误:', err.stack);
  res.status(500).json({
    success: false,
    message: '服务器内部错误～请稍后重试🥺',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 启动服务器
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`✨ 超可爱手账后端API启动成功！`);
  console.log(`📡 服务器运行在 http://localhost:${PORT}`);
  console.log(`🔒 环境: ${process.env.NODE_ENV}`);
});

module.exports = app;