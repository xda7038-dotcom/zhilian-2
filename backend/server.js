/**
 * 智链实习平台 - 后端入口
 * 运行: node server.js  (或 npm run dev)
 * 默认端口: 3001
 *
 * 切换前端到真实API:
 *   frontend/js/api.js -> ApiConfig.BASE_URL = 'http://localhost:3001/api/v1'
 */

require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const app     = express();

// ---- 中间件 ----
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---- 静态文件托管（前端页面，位于项目根目录） ----
app.use(express.static(path.join(__dirname, '..')));

// ---- 路由 ----
app.use('/api/v1/auth',     require('./routes/auth'));
app.use('/api/v1/student',  require('./routes/student'));
app.use('/api/v1/school',   require('./routes/school'));
app.use('/api/v1/company',  require('./routes/company'));
app.use('/api/v1/platform', require('./routes/platform'));
app.use('/api/v1/survey',   require('./routes/survey'));
app.use('/api/v1/ai',       require('./routes/ai'));

// ---- 健康检查 ----
app.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// ---- 启动 ----
const PORT = process.env.PORT || 3001;
const Users = require('./models/users');

// 等待 Users 模块就绪后再启动
Users.onReady(() => {
  app.listen(PORT, () => {
    console.log(`[智链后端] 运行在 http://localhost:${PORT}`);
    console.log(`[智链后端] API 基础路径: http://localhost:${PORT}/api/v1`);
    console.log(`[智链后端] 存储模式: ${Users.storageType}`);
  });
});
