console.log('设备路由文件被加载 - 调试版本');
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');
const prisma = new PrismaClient();
const router = express.Router();

// 测试路由
router.get('/test', (req, res) => {
  console.log('设备测试路由被调用 - 路径: /api/equipment/test');
  res.json({ message: '设备路由测试成功', timestamp: new Date().toISOString() });
});
// 获取设备列表
router.get('/', (req, res) => {
  console.log('设备列表路由被调用');
  res.json({ 
    success: true, 
    message: '设备列表',
    data: []
  });
});

module.exports = router;
