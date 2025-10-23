const express = require('express');
const router = express.Router();
const { PurchaseRequestModel, SupplierModel } = require('../models/PurchaseRequest');

// 获取采购申请列表
router.get('/requests', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status, 
      priority,
      applicant,
      requestNumber
    } = req.query;

    const query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (priority) {
      query.priority = priority;
    }
    
    if (applicant) {
      query.applicant = applicant;
    }
    
    if (requestNumber) {
      query.requestNumber = requestNumber;
    }

    const requests = await PurchaseRequestModel.find(query);
    const total = await PurchaseRequestModel.countDocuments(query);

    // 模拟分页
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedRequests = requests.slice(startIndex, endIndex);

    res.json({
      requests: paginatedRequests,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('获取采购申请错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 获取单个采购申请详情
router.get('/requests/:id', async (req, res) => {
  try {
    const request = await PurchaseRequestModel.findById(req.params.id);
    
    if (!request) {
      return res.status(404).json({ message: '采购申请不存在' });
    }
    
    res.json(request);
  } catch (error) {
    console.error('获取采购申请详情错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 创建采购申请
router.post('/requests', async (req, res) => {
  try {
    const request = await PurchaseRequestModel.create(req.body);
    res.status(201).json(request);
  } catch (error) {
    console.error('创建采购申请错误:', error);
    res.status(400).json({ message: error.message });
  }
});

// 更新采购申请
router.put('/requests/:id', async (req, res) => {
  try {
    const request = await PurchaseRequestModel.findByIdAndUpdate(
      req.params.id,
      req.body
    );
    
    if (!request) {
      return res.status(404).json({ message: '采购申请不存在' });
    }
    
    res.json(request);
  } catch (error) {
    console.error('更新采购申请错误:', error);
    res.status(400).json({ message: error.message });
  }
});

// 删除采购申请
router.delete('/requests/:id', async (req, res) => {
  try {
    const request = await PurchaseRequestModel.findByIdAndDelete(req.params.id);
    
    if (!request) {
      return res.status(404).json({ message: '采购申请不存在' });
    }
    
    res.json({ message: '采购申请删除成功' });
  } catch (error) {
    console.error('删除采购申请错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 审批采购申请
router.post('/requests/:id/approve', async (req, res) => {
  try {
    const { approver, role, comment, status } = req.body;
    
    const approvalRecord = {
      approver,
      role,
      status,
      comment,
      date: new Date().toLocaleString('zh-CN')
    };
    
    const request = await PurchaseRequestModel.findByIdAndUpdate(
      req.params.id,
      { 
        status,
        approvalHistory: [approvalRecord]
      }
    );
    
    if (!request) {
      return res.status(404).json({ message: '采购申请不存在' });
    }
    
    res.json({ message: '审批操作成功', request });
  } catch (error) {
    console.error('审批采购申请错误:', error);
    res.status(400).json({ message: error.message });
  }
});

// 获取采购统计
router.get('/stats', async (req, res) => {
  try {
    const requests = await PurchaseRequestModel.find();
    
    const totalRequests = requests.length;
    const pendingApproval = requests.filter(req => req.status === '待审批').length;
    const inProgress = requests.filter(req => req.status === '审批中').length;
    const completed = requests.filter(req => req.status === '已完成').length;
    const rejected = requests.filter(req => req.status === '已拒绝').length;
    
    const urgentRequests = requests.filter(req => req.priority === '加急').length;
    const totalAmount = requests.reduce((sum, req) => sum + req.totalAmount, 0);
    
    // 按状态统计金额
    const amountByStatus = {
      pending: requests.filter(req => req.status === '待审批').reduce((sum, req) => sum + req.totalAmount, 0),
      inProgress: requests.filter(req => req.status === '审批中').reduce((sum, req) => sum + req.totalAmount, 0),
      completed: requests.filter(req => req.status === '已完成').reduce((sum, req) => sum + req.totalAmount, 0),
      rejected: requests.filter(req => req.status === '已拒绝').reduce((sum, req) => sum + req.totalAmount, 0)
    };

    res.json({
      totalRequests,
      pendingApproval,
      inProgress,
      completed,
      rejected,
      urgentRequests,
      totalAmount: totalAmount.toFixed(2),
      amountByStatus
    });
  } catch (error) {
    console.error('获取采购统计错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 供应商管理API

// 获取供应商列表
router.get('/suppliers', async (req, res) => {
  try {
    const { page = 1, limit = 10, status, supplierName } = req.query;

    const query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (supplierName) {
      query.supplierName = supplierName;
    }

    const suppliers = await SupplierModel.find(query);
    const total = await SupplierModel.countDocuments(query);

    // 模拟分页
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedSuppliers = suppliers.slice(startIndex, endIndex);

    res.json({
      suppliers: paginatedSuppliers,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('获取供应商列表错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 获取单个供应商详情
router.get('/suppliers/:id', async (req, res) => {
  try {
    const supplier = await SupplierModel.findById(req.params.id);
    
    if (!supplier) {
      return res.status(404).json({ message: '供应商不存在' });
    }
    
    res.json(supplier);
  } catch (error) {
    console.error('获取供应商详情错误:', error);
    res.status(500).json({ message: error.message });
  }
});

// 创建供应商
router.post('/suppliers', async (req, res) => {
  try {
    const supplier = await SupplierModel.create(req.body);
    res.status(201).json(supplier);
  } catch (error) {
    console.error('创建供应商错误:', error);
    res.status(400).json({ message: error.message });
  }
});

// 更新供应商
router.put('/suppliers/:id', async (req, res) => {
  try {
    const supplier = await SupplierModel.findByIdAndUpdate(
      req.params.id,
      req.body
    );
    
    if (!supplier) {
      return res.status(404).json({ message: '供应商不存在' });
    }
    
    res.json(supplier);
  } catch (error) {
    console.error('更新供应商错误:', error);
    res.status(400).json({ message: error.message });
  }
});

// 删除供应商
router.delete('/suppliers/:id', async (req, res) => {
  try {
    const supplier = await SupplierModel.findByIdAndDelete(req.params.id);
    
    if (!supplier) {
      return res.status(404).json({ message: '供应商不存在' });
    }
    
    res.json({ message: '供应商删除成功' });
  } catch (error) {
    console.error('删除供应商错误:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
