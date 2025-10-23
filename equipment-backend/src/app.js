const express = require('express');
const { PrismaClient } = require('@prisma/client');
const cors = require('cors');
const { connectDB } = require('./config/database');
const app = express();
const prisma = new PrismaClient();

console.log('服务器启动 - 包含调度、报表、维保、配件和采购模块');

// 初始化内存数据
connectDB();

app.use(cors());
app.use(express.json());

// 请求日志中间件
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// 基础路由
app.get('/', (req, res) => {
  res.json({ 
    message: '施工设备管理系统API',
    version: '2.0.0',
    modules: ['认证', '设备管理', '调度管理', '报表管理', '维保管理', '配件管理', '采购管理'],
    timestamp: new Date().toISOString()
  });
});

// 获取设备列表API
app.get('/api/equipment', async (req, res) => {
  try {
    const equipment = await prisma.equipment.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json({
      success: true,
      data: equipment,
      message: `获取设备列表成功，共${equipment.length}台设备`
    });
  } catch (error) {
    console.error('获取设备列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取设备列表失败'
    });
  }
});

// 获取操作员列表API
app.get('/api/operators', async (req, res) => {
  try {
    res.json({
      success: true,
      data: [
        {
          id: 1,
          username: 'operator1',
          profile: {
            fullName: '张三',
            position: '高级操作员',
            phone: '13800138000',
            department: '工程部'
          }
        },
        {
          id: 2,
          username: 'operator2', 
          profile: {
            fullName: '李四',
            position: '操作员',
            phone: '13800138001',
            department: '工程部'
          }
        },
        {
          id: 3,
          username: 'operator3',
          profile: {
            fullName: '王五',
            position: '操作员',
            phone: '13800138002',
            department: '工程部'
          }
        }
      ],
      message: '获取操作员列表成功'
    });
  } catch (error) {
    console.error('获取操作员列表错误:', error);
    res.json({
      success: true,
      data: [],
      message: '获取操作员列表成功（空数据）'
    });
  }
});

// 导入其他路由
try {
  const authRoutes = require('./routes/auth');
  const equipmentRoutes = require('./routes/equipment');
  const dispatchRoutes = require('./routes/dispatch');
  const reportRoutes = require('./routes/reports');
  const equipmentLedgerRoutes = require('./routes/equipmentLedger');
  const maintenanceRoutes = require('./routes/maintenance');
  const partsRoutes = require('./routes/parts');
  const purchaseRoutes = require('./routes/purchase');
            
  app.use('/api/auth', authRoutes);
  app.use('/api/equipment', equipmentRoutes);
  app.use('/api/dispatch', dispatchRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api/equipment/ledger', equipmentLedgerRoutes);
  app.use('/api/maintenance', maintenanceRoutes);
  app.use('/api/parts', partsRoutes);
  app.use('/api/purchase', purchaseRoutes);
          
  console.log('所有路由加载成功');
} catch (error) {   
  console.log('部分路由加载失败，继续启动:', error.message);
}

// 健康检查路由
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    database: 'memory',
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`服务器运行在 ${PORT} 端口`);
  console.log('API模块:');
  console.log('- 基础API: /, /health');
  console.log('- 设备管理: /api/equipment');
  console.log('- 操作员管理: /api/operators');
  console.log('- 调度管理: /api/dispatch');
  console.log('- 报表管理: /api/reports');
  console.log('- 维保管理: /api/maintenance');
  console.log('- 配件管理: /api/parts');
  console.log('- 采购管理: /api/purchase');
});

// 添加报表路由
try {
  const reportRoutes = require('./routes/reports');
  app.use('/api/reports', reportRoutes);
  console.log('- 报表系统: /api/reports');
} catch (error) {
  console.log('报表路由加载失败:', error.message);
}

// 添加报表路由
try {
  const reportRoutes = require('./routes/reports');
  app.use('/api/reports', reportRoutes);
  console.log('- 报表系统: /api/reports');
} catch (error) {
  console.log('报表路由加载失败:', error.message);
}

// 添加报表路由
try {
  const reportRoutes = require('./routes/reports');
  app.use('/api/reports', reportRoutes);
  console.log('- 报表系统: /api/reports');
} catch (error) {
  console.log('报表路由加载失败:', error.message);
}

// 添加报表路由
try {
  const reportRoutes = require('./routes/reports');
  app.use('/api/reports', reportRoutes);
  console.log('- 报表系统: /api/reports');
} catch (error) {
  console.log('报表路由加载失败:', error.message);
}

// 添加报表路由
try {
  const reportRoutes = require('./routes/reports');
  app.use('/api/reports', reportRoutes);
  console.log('- 报表系统: /api/reports');
} catch (error) {
  console.log('报表路由加载失败:', error.message);
}
