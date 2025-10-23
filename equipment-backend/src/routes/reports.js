const express = require('express');
const router = express.Router();
const { getMaintenanceModel, getPartsModel } = require('../config/database');

// 获取维保统计报表
router.get('/maintenance-stats', async (req, res) => {
  try {
    const MaintenanceRecord = getMaintenanceModel();
    const PartsInventory = getPartsModel();
    
    const maintenanceRecords = await MaintenanceRecord.find();
    const partsInventory = await PartsInventory.find();

    // 基础统计
    const totalMaintenance = maintenanceRecords.length;
    const completedMaintenance = maintenanceRecords.filter(r => r.status === '已完成').length;
    const pendingMaintenance = maintenanceRecords.filter(r => r.status === '待执行').length;
    const overdueMaintenance = maintenanceRecords.filter(r => r.status === '已过期').length;

    // 按设备类型统计
    const equipmentTypeStats = maintenanceRecords.reduce((acc, record) => {
      const type = record.equipmentType || '未知类型';
      if (!acc[type]) {
        acc[type] = { count: 0, totalCost: 0 };
      }
      acc[type].count++;
      acc[type].totalCost += record.cost || 0;
      return acc;
    }, {});

    // 按月份统计
    const monthlyStats = maintenanceRecords.reduce((acc, record) => {
      const date = new Date(record.maintenanceDate);
      const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      
      if (!acc[monthKey]) {
        acc[monthKey] = { 
          count: 0, 
          totalCost: 0,
          completed: 0,
          pending: 0
        };
      }
      
      acc[monthKey].count++;
      acc[monthKey].totalCost += record.cost || 0;
      if (record.status === '已完成') acc[monthKey].completed++;
      if (record.status === '待执行') acc[monthKey].pending++;
      
      return acc;
    }, {});

    // 配件统计
    const totalParts = partsInventory.length;
    const lowStockParts = partsInventory.filter(p => 
      p.currentStock <= p.minStock * 1.2 && p.currentStock > 0
    ).length;
    const outOfStockParts = partsInventory.filter(p => p.currentStock === 0).length;
    const totalInventoryValue = partsInventory.reduce((sum, part) => sum + (part.totalValue || 0), 0);

    // 按配件类别统计
    const partsCategoryStats = partsInventory.reduce((acc, part) => {
      const category = part.category || '其他';
      if (!acc[category]) {
        acc[category] = { count: 0, totalValue: 0 };
      }
      acc[category].count++;
      acc[category].totalValue += part.totalValue || 0;
      return acc;
    }, {});

    res.json({
      // 基础统计
      basicStats: {
        totalMaintenance,
        completedMaintenance,
        pendingMaintenance,
        overdueMaintenance,
        completionRate: totalMaintenance > 0 ? (completedMaintenance / totalMaintenance * 100).toFixed(1) : 0,
        totalParts,
        lowStockParts,
        outOfStockParts,
        totalInventoryValue: totalInventoryValue.toFixed(2)
      },
      
      // 设备类型统计
      equipmentTypeStats: Object.entries(equipmentTypeStats).map(([type, stats]) => ({
        type,
        count: stats.count,
        totalCost: stats.totalCost.toFixed(2),
        avgCost: (stats.totalCost / stats.count).toFixed(2)
      })),
      
      // 月度统计
      monthlyStats: Object.entries(monthlyStats).map(([month, stats]) => ({
        month,
        count: stats.count,
        totalCost: stats.totalCost.toFixed(2),
        completed: stats.completed,
        pending: stats.pending,
        completionRate: (stats.completed / stats.count * 100).toFixed(1)
      })),
      
      // 配件统计
      partsCategoryStats: Object.entries(partsCategoryStats).map(([category, stats]) => ({
        category,
        count: stats.count,
        totalValue: stats.totalValue.toFixed(2),
        avgValue: (stats.totalValue / stats.count).toFixed(2)
      })),
      
      // 最近活动
      recentActivities: maintenanceRecords
        .sort((a, b) => new Date(b.maintenanceDate) - new Date(a.maintenanceDate))
        .slice(0, 10)
        .map(record => ({
          id: record._id,
          equipmentName: record.equipmentName,
          maintenanceType: record.maintenanceType,
          date: record.maintenanceDate,
          cost: record.cost || 0,
          status: record.status
        }))
    });
  } catch (error) {
    console.error('获取维保统计报表错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 获取配件消耗报表
router.get('/parts-consumption', async (req, res) => {
  try {
    const PartsInventory = getPartsModel();
    const partsInventory = await PartsInventory.find();

    // 模拟配件消耗数据
    const consumptionData = partsInventory.map(part => ({
      partNumber: part.partNumber,
      partName: part.partName,
      category: part.category,
      currentStock: part.currentStock,
      minStock: part.minStock,
      maxStock: part.maxStock,
      monthlyConsumption: Math.floor(Math.random() * 20) + 1, // 模拟月消耗量
      reorderLevel: Math.max(part.minStock * 1.5, 10),
      status: part.currentStock === 0 ? '缺货' : 
              part.currentStock <= part.minStock ? '急需补货' :
              part.currentStock <= part.minStock * 1.2 ? '库存预警' : '正常'
    }));

    res.json({
      consumptionData,
      summary: {
        totalParts: partsInventory.length,
        needReorder: consumptionData.filter(p => p.status === '急需补货').length,
        lowStock: consumptionData.filter(p => p.status === '库存预警').length,
        outOfStock: consumptionData.filter(p => p.status === '缺货').length
      }
    });
  } catch (error) {
    console.error('获取配件消耗报表错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 导出报表数据
router.get('/export', async (req, res) => {
  try {
    const { type } = req.query;
    
    // 模拟导出功能
    const exportData = {
      type,
      timestamp: new Date().toISOString(),
      downloadUrl: '/api/reports/download/sample-report.xlsx',
      message: '报表导出功能开发中，当前为模拟数据'
    };

    res.json(exportData);
  } catch (error) {
    console.error('导出报表错误:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
