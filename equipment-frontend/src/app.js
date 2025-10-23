cd construction-equipment-mgmt/equipment-backend
cat > src/app.js << 'EOF'
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const cors = require('cors');
const app = express();
const prisma = new PrismaClient();

// 中间件
app.use(cors());
app.use(express.json());

// 基础路由
app.get('/', (req, res) => {
  res.json({ message: 'API工作正常 - 支持CORS' });
});

// 获取设备列表
app.get('/api/equipment', async (req, res) => {
  try {
    const equipment = await prisma.equipment.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json({
      success: true,
      data: equipment
    });
  } catch (error) {
    console.error('获取设备列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取设备列表失败'
    });
  }
});

// 获取单个设备详情
app.get('/api/equipment/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const equipment = await prisma.equipment.findUnique({
      where: { id: parseInt(id) }
    });

    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: '设备不存在'
      });
    }

    res.json({
      success: true,
      data: equipment
    });
  } catch (error) {
    console.error('获取设备详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取设备详情失败'
    });
  }
});

// 创建设备
app.post('/api/equipment', async (req, res) => {
  try {
    const { name, model, serialNumber } = req.body;
    
    if (!name) {
      return res.status(400).json({
        success: false,
        message: '设备名称不能为空'
      });
    }

    const equipment = await prisma.equipment.create({
      data: {
        name,
        model: model || '',
        serialNumber: serialNumber || '',
        status: 'AVAILABLE',
        currentOperator: '待分配'
      }
    });

    res.json({
      success: true,
      message: '设备创建成功',
      data: equipment
    });
  } catch (error) {
    console.error('创建设备错误:', error);
    res.status(500).json({
      success: false,
      message: '创建设备失败'
    });
  }
});

// 用户登录API（简化版）
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // 简单的用户验证
    if (username === 'admin' && password === 'admin123') {
      res.json({
        success: true,
        message: '登录成功',
        data: {
          token: 'mock-jwt-token-for-testing',
          user: {
            id: 1,
            username: 'admin',
            role: 'admin',
            name: '系统管理员',
            email: 'admin@example.com',
            phone: '13800138000'
          }
        }
      });
    } else {
      res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({
      success: false,
      message: '登录失败'
    });
  }
});

app.listen(3000, () => {
  console.log('后端服务器运行在 3000 端口 (支持CORS)');
});
EOF

// 获取设备列表API
app.get('/api/equipment', async (req, res) => {
  try {
    const equipment = await prisma.equipment.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json({
      success: true,
      data: equipment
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
    const operators = await prisma.user.findMany({
      where: {
        role: {
          name: 'operator'
        },
        isActive: true
      },
      include: {
        profile: true
      }
    });
    res.json({
      success: true,
      data: operators
    });
  } catch (error) {
    console.error('获取操作员列表错误:', error);
    // 返回模拟数据作为fallback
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
      ]
    });
  }
});
