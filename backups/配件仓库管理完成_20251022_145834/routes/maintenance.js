const express = require('express');
const router = express.Router();
const { getMaintenanceModel } = require('../config/database');

// 获取维保记录列表
router.get('/records', async (req, res) => {
  try {
    const MaintenanceRecord = getMaintenanceModel();
    const { 
      page = 1, 
      limit = 10, 
      equipmentId, 
      status, 
      maintenanceType
    } = req.query;

    const query = {};
    
    if (equipmentId) {
      query.equipmentId = equipmentId;
    }
    
    if (status) {
      query.status = status;
    }
    
    if (maintenanceType) {
      query.maintenanceType = maintenanceType;
    }

    const records = await MaintenanceRecord.find(query);
    const total = await MaintenanceRecord.countDocuments(query);

    // 模拟分页
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedRecords = records.slice(startIndex, endIndex);

    res.json({
      records: paginatedRecords,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('获取维保记录错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 创建维保记录
router.post('/records', async (req, res) => {
  try {
    const MaintenanceRecord = getMaintenanceModel();
    const record = await MaintenanceRecord.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    console.error('创建维保记录错误:', error);
    res.status(400).json({ message: error.message });
  }
});

// 更新维保记录
router.put('/records/:id', async (req, res) => {
  try {
    const MaintenanceRecord = getMaintenanceModel();
    const record = await MaintenanceRecord.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    
    if (!record) {
      return res.status(404).json({ message: '维保记录不存在' });
    }
    
    res.json(record);
  } catch (error) {
    console.error('更新维保记录错误:', error);
    res.status(400).json({ message: error.message });
  }
});

// 删除维保记录
router.delete('/records/:id', async (req, res) => {
  try {
    const MaintenanceRecord = getMaintenanceModel();
    const record = await MaintenanceRecord.findByIdAndDelete(req.params.id);
    
    if (!record) {
      return res.status(404).json({ message: '维保记录不存在' });
    }
    
    res.json({ message: '维保记录删除成功' });
  } catch (error) {
    console.error('删除维保记录错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 获取维保统计
router.get('/stats', async (req, res) => {
  try {
    const MaintenanceRecord = getMaintenanceModel();
    const records = await MaintenanceRecord.find();
    
    const total = records.length;
    const completed = records.filter(r => r.status === '已完成').length;
    const pending = records.filter(r => r.status === '待执行').length;
    const overdue = records.filter(r => r.status === '已过期').length;

    // 即将到期的维保（30天内）
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);
    const upcoming = records.filter(r => 
      r.status === '待执行' && 
      new Date(r.nextMaintenanceDate) <= thirtyDaysLater
    ).length;

    res.json({
      total,
      completed,
      pending,
      overdue,
      upcoming
    });
  } catch (error) {
    console.error('获取维保统计错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 获取维保到期提醒
router.get('/alerts', async (req, res) => {
  try {
    const MaintenanceRecord = getMaintenanceModel();
    const records = await MaintenanceRecord.find({ status: '待执行' });
    
    const today = new Date();
    const alerts = records.map(record => {
      const remainingDays = Math.ceil((new Date(record.nextMaintenanceDate) - today) / (1000 * 60 * 60 * 24));
      
      let level = 'low';
      if (remainingDays <= 0) level = 'high';
      else if (remainingDays <= 3) level = 'high';
      else if (remainingDays <= 7) level = 'medium';

      return {
        id: record._id,
        equipmentName: record.equipmentName,
        equipmentId: record.equipmentId,
        maintenanceType: record.maintenanceType,
        dueDate: record.nextMaintenanceDate.split('T')[0],
        remainingDays,
        level
      };
    }).filter(alert => alert.remainingDays <= 30) // 只显示30天内的提醒
      .sort((a, b) => a.remainingDays - b.remainingDays)
      .slice(0, 10); // 最多显示10条

    res.json(alerts);
  } catch (error) {
    console.error('获取维保提醒错误:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
