const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// 获取所有调度任务
router.get('/schedules', async (req, res) => {
  try {
    const schedules = await prisma.schedule.findMany({
      include: {
        equipment: {
          select: { id: true, name: true, model: true, type: true }
        },
        operator: {
          select: { 
            id: true, 
            username: true,
            profile: {
              select: { fullName: true, phone: true }
            }
          }
        },
        createdBy: {
          select: { 
            id: true,
            username: true,
            profile: {
              select: { fullName: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ 
      success: true, 
      data: schedules,
      message: '获取调度任务成功'
    });
  } catch (error) {
    console.error('获取调度任务错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '获取调度任务失败',
      error: error.message 
    });
  }
});

// 创建调度任务
router.post('/schedules', async (req, res) => {
  try {
    const { equipmentId, operatorId, planStart, planEnd, description } = req.body;
    
    const schedule = await prisma.schedule.create({
      data: {
        equipmentId: parseInt(equipmentId),
        operatorId: parseInt(operatorId),
        createdById: 1, // 默认管理员ID
        planStart: new Date(planStart),
        planEnd: planEnd ? new Date(planEnd) : null,
        status: 'pending'
      },
      include: {
        equipment: {
          select: { id: true, name: true, model: true, type: true }
        },
        operator: {
          select: { 
            id: true, 
            username: true,
            profile: {
              select: { fullName: true, phone: true }
            }
          }
        }
      }
    });
    
    res.status(201).json({ 
      success: true, 
      data: schedule,
      message: '调度任务创建成功'
    });
  } catch (error) {
    console.error('创建调度任务错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '创建调度任务失败',
      error: error.message 
    });
  }
});

// 更新调度任务状态
router.put('/schedules/:id', async (req, res) => {
  try {
    const { status, actualStart, actualEnd } = req.body;
    
    const schedule = await prisma.schedule.update({
      where: { id: parseInt(req.params.id) },
      data: {
        status: status,
        actualStart: actualStart ? new Date(actualStart) : null,
        actualEnd: actualEnd ? new Date(actualEnd) : null
      },
      include: {
        equipment: {
          select: { id: true, name: true, model: true, type: true }
        },
        operator: {
          select: { 
            id: true, 
            username: true,
            profile: {
              select: { fullName: true, phone: true }
            }
          }
        }
      }
    });
    
    res.json({ 
      success: true, 
      data: schedule,
      message: '调度任务更新成功'
    });
  } catch (error) {
    console.error('更新调度任务错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '更新调度任务失败',
      error: error.message 
    });
  }
});

// 删除调度任务
router.delete('/schedules/:id', async (req, res) => {
  try {
    await prisma.schedule.delete({
      where: { id: parseInt(req.params.id) }
    });
    
    res.json({ 
      success: true, 
      message: '调度任务删除成功'
    });
  } catch (error) {
    console.error('删除调度任务错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '删除调度任务失败',
      error: error.message 
    });
  }
});

// 获取设备实时位置
router.get('/equipment/:id/location', async (req, res) => {
  try {
    const location = await prisma.equipmentLocation.findFirst({
      where: { equipmentId: parseInt(req.params.id) },
      orderBy: { createdAt: 'desc' },
      include: {
        equipment: {
          select: { id: true, name: true, model: true }
        }
      }
    });
    
    res.json({ 
      success: true, 
      data: location,
      message: location ? '获取设备位置成功' : '暂无位置数据'
    });
  } catch (error) {
    console.error('获取设备位置错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '获取设备位置失败',
      error: error.message 
    });
  }
});

// 更新设备位置
router.post('/equipment/:id/location', async (req, res) => {
  try {
    const { latitude, longitude, address } = req.body;
    
    const location = await prisma.equipmentLocation.create({
      data: {
        equipmentId: parseInt(req.params.id),
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        address: address
      }
    });
    
    res.status(201).json({ 
      success: true, 
      data: location,
      message: '设备位置更新成功'
    });
  } catch (error) {
    console.error('更新设备位置错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '更新设备位置失败',
      error: error.message 
    });
  }
});

// 获取设备工作时长统计
router.get('/equipment/:id/working-hours', async (req, res) => {
  try {
    const today = new Date();
    const thirtyDaysAgo = new Date(today.setDate(today.getDate() - 30));
    
    const schedules = await prisma.schedule.findMany({
      where: {
        equipmentId: parseInt(req.params.id),
        planStart: { gte: thirtyDaysAgo },
        status: 'completed'
      },
      select: {
        planStart: true,
        actualStart: true,
        actualEnd: true,
        status: true
      }
    });
    
    // 计算总工作时长
    const totalHours = schedules.reduce((total, schedule) => {
      const start = schedule.actualStart || schedule.planStart;
      const end = schedule.actualEnd || schedule.planEnd;
      if (start && end) {
        const hours = (new Date(end) - new Date(start)) / (1000 * 60 * 60);
        return total + hours;
      }
      return total;
    }, 0);
    
    res.json({ 
      success: true, 
      data: { 
        schedules,
        totalHours: Math.round(totalHours * 100) / 100,
        daysCount: schedules.length,
        averageHours: schedules.length > 0 ? Math.round((totalHours / schedules.length) * 100) / 100 : 0
      },
      message: '获取工作时长统计成功'
    });
  } catch (error) {
    console.error('获取工作时长错误:', error);
    res.status(500).json({ 
      success: false, 
      message: '获取工作时长失败',
      error: error.message 
    });
  }
});

module.exports = router;
