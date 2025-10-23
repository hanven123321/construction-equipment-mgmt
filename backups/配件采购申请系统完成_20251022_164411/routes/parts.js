const express = require('express');
const router = express.Router();
const { getPartsModel } = require('../config/database');

// 获取配件库存列表
router.get('/inventory', async (req, res) => {
  try {
    const PartsInventory = getPartsModel();
    const { 
      page = 1, 
      limit = 10, 
      category, 
      status,
      search 
    } = req.query;

    const query = {};
    
    if (category) {
      query.category = category;
    }
    
    if (status) {
      query.status = status;
    }
    
    if (search) {
      query.search = search;
    }

    const inventory = await PartsInventory.find(query);
    const total = await PartsInventory.countDocuments(query);

    // 模拟分页
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedInventory = inventory.slice(startIndex, endIndex);

    res.json({
      inventory: paginatedInventory,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('获取配件库存错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 获取单个配件详情
router.get('/inventory/:id', async (req, res) => {
  try {
    const PartsInventory = getPartsModel();
    const part = await PartsInventory.findById(req.params.id);
    
    if (!part) {
      return res.status(404).json({ message: '配件不存在' });
    }
    
    res.json(part);
  } catch (error) {
    console.error('获取配件详情错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 创建配件库存
router.post('/inventory', async (req, res) => {
  try {
    const PartsInventory = getPartsModel();
    const part = await PartsInventory.create(req.body);
    res.status(201).json(part);
  } catch (error) {
    console.error('创建配件错误:', error);
    res.status(400).json({ message: error.message });
  }
});

// 更新配件库存
router.put('/inventory/:id', async (req, res) => {
  try {
    const PartsInventory = getPartsModel();
    const part = await PartsInventory.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    
    if (!part) {
      return res.status(404).json({ message: '配件不存在' });
    }
    
    res.json(part);
  } catch (error) {
    console.error('更新配件错误:', error);
    res.status(400).json({ message: error.message });
  }
});

// 删除配件库存
router.delete('/inventory/:id', async (req, res) => {
  try {
    const PartsInventory = getPartsModel();
    const part = await PartsInventory.findByIdAndDelete(req.params.id);
    
    if (!part) {
      return res.status(404).json({ message: '配件不存在' });
    }
    
    res.json({ message: '配件删除成功' });
  } catch (error) {
    console.error('删除配件错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 获取配件统计
router.get('/stats', async (req, res) => {
  try {
    const PartsInventory = getPartsModel();
    const inventory = await PartsInventory.find();
    
    const totalParts = inventory.length;
    const lowStockParts = inventory.filter(part => 
      part.currentStock <= part.minStock * 1.2 && part.currentStock > 0
    ).length;
    const outOfStockParts = inventory.filter(part => 
      part.currentStock === 0
    ).length;
    
    // 按类别统计
    const categoryStats = await PartsInventory.aggregate();

    // 库存预警列表
    const alertParts = inventory.filter(part => 
      part.currentStock === 0 || part.currentStock <= part.minStock * 1.2
    ).slice(0, 10);

    res.json({
      totalParts,
      lowStockParts,
      outOfStockParts,
      categoryStats,
      alertParts
    });
  } catch (error) {
    console.error('获取配件统计错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 简化版本 - 入库管理（基础功能）
router.get('/inbound', async (req, res) => {
  try {
    res.json({
      inboundRecords: [],
      totalPages: 1,
      currentPage: 1,
      total: 0
    });
  } catch (error) {
    console.error('获取入库记录错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 简化版本 - 创建入库记录
router.post('/inbound', async (req, res) => {
  try {
    const PartsInventory = getPartsModel();
    const inbound = req.body;
    
    // 更新库存
    let part = await PartsInventory.findOne({ partNumber: inbound.partNumber });
    if (part) {
      part.currentStock += inbound.quantity;
      part.lastInboundDate = inbound.inboundDate;
      part.unitPrice = inbound.unitPrice;
    } else {
      part = await PartsInventory.create({
        partNumber: inbound.partNumber,
        partName: inbound.partName,
        partSpec: inbound.partSpec,
        category: '其他',
        unit: inbound.unit,
        currentStock: inbound.quantity,
        minStock: 1,
        maxStock: 100,
        supplier: inbound.supplier,
        unitPrice: inbound.unitPrice,
        location: inbound.storageLocation,
        createdBy: inbound.createdBy || 'system'
      });
    }
    
    res.status(201).json({ message: '入库成功', part });
  } catch (error) {
    console.error('入库错误:', error);
    res.status(400).json({ message: error.message });
  }
});

// 简化版本 - 出库管理
router.get('/outbound', async (req, res) => {
  try {
    res.json({
      outboundRecords: [],
      totalPages: 1,
      currentPage: 1,
      total: 0
    });
  } catch (error) {
    console.error('获取出库记录错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 简化版本 - 创建出库记录
router.post('/outbound', async (req, res) => {
  try {
    const PartsInventory = getPartsModel();
    const outbound = req.body;
    
    // 检查库存是否足够
    const part = await PartsInventory.findOne({ partNumber: outbound.partNumber });
    if (!part || part.currentStock < outbound.quantity) {
      return res.status(400).json({ message: '库存不足' });
    }
    
    // 更新库存
    part.currentStock -= outbound.quantity;
    part.lastOutboundDate = outbound.outboundDate;
    
    res.status(201).json({ message: '出库成功', part });
  } catch (error) {
    console.error('出库错误:', error);
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
