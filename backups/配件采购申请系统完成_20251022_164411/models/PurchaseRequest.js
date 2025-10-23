// 采购申请数据模型
const purchaseRequests = [
  {
    _id: '1',
    requestNumber: 'PR20240115001',
    requestDate: '2024-01-15',
    applicant: '张三',
    department: '维修部',
    status: '待审批',
    priority: '普通',
    totalAmount: 12500.00,
    items: [
      {
        partNumber: 'PART001',
        partName: '发动机机油滤清器',
        partSpec: 'CAT-1234',
        quantity: 50,
        unit: '个',
        unitPrice: 85.50,
        totalPrice: 4275.00,
        reason: '日常维护消耗品补充'
      },
      {
        partNumber: 'PART002', 
        partName: '液压油管',
        partSpec: 'HYD-5678',
        quantity: 15,
        unit: '根',
        unitPrice: 320.00,
        totalPrice: 4800.00,
        reason: '设备维修更换需求'
      },
      {
        partNumber: 'PART005',
        partName: '柴油滤清器',
        partSpec: 'FIL-9012',
        quantity: 30,
        unit: '个',
        unitPrice: 45.00,
        totalPrice: 1350.00,
        reason: '预防性维护备件'
      },
      {
        partNumber: 'PART008',
        partName: '刹车片',
        partSpec: 'BRK-3456',
        quantity: 20,
        unit: '套',
        unitPrice: 105.00,
        totalPrice: 2100.00,
        reason: '设备安全检查更换'
      }
    ],
    supplier: '卡特彼勒配件中心',
    expectedDate: '2024-01-25',
    reason: '季度维护配件采购',
    attachments: [],
    approvalHistory: [
      {
        approver: '李四',
        role: '部门经理',
        status: '提交',
        comment: '申请已提交',
        date: '2024-01-15 09:30:00'
      }
    ],
    createdAt: '2024-01-15T08:00:00Z',
    updatedAt: '2024-01-15T08:00:00Z'
  },
  {
    _id: '2',
    requestNumber: 'PR20240116001',
    requestDate: '2024-01-16',
    applicant: '王五',
    department: '工程部',
    status: '审批中',
    priority: '加急',
    totalAmount: 8500.00,
    items: [
      {
        partNumber: 'PART003',
        partName: '传动轴',
        partSpec: 'TRN-7890',
        quantity: 2,
        unit: '根',
        unitPrice: 3200.00,
        totalPrice: 6400.00,
        reason: '设备故障紧急更换'
      },
      {
        partNumber: 'PART006',
        partName: '轮胎',
        partSpec: 'TIR-2345',
        quantity: 4,
        unit: '个',
        unitPrice: 525.00,
        totalPrice: 2100.00,
        reason: '设备轮胎磨损更换'
      }
    ],
    supplier: '徐工配件',
    expectedDate: '2024-01-20',
    reason: '设备紧急维修采购',
    attachments: [],
    approvalHistory: [
      {
        approver: '王五',
        role: '申请人',
        status: '提交',
        comment: '紧急维修申请',
        date: '2024-01-16 14:20:00'
      },
      {
        approver: '赵六',
        role: '部门主管',
        status: '审批通过',
        comment: '同意紧急采购',
        date: '2024-01-16 15:30:00'
      }
    ],
    createdAt: '2024-01-16T08:00:00Z',
    updatedAt: '2024-01-16T08:00:00Z'
  },
  {
    _id: '3',
    requestNumber: 'PR20240117001',
    requestDate: '2024-01-17',
    applicant: '李四',
    department: '维修部',
    status: '已完成',
    priority: '普通',
    totalAmount: 3200.00,
    items: [
      {
        partNumber: 'PART004',
        partName: '润滑油',
        partSpec: 'LUB-1234',
        quantity: 100,
        unit: '升',
        unitPrice: 32.00,
        totalPrice: 3200.00,
        reason: '设备定期保养'
      }
    ],
    supplier: '壳牌润滑油',
    expectedDate: '2024-01-22',
    reason: '设备保养耗材采购',
    attachments: [],
    approvalHistory: [
      {
        approver: '李四',
        role: '申请人',
        status: '提交',
        comment: '常规保养采购',
        date: '2024-01-17 10:15:00'
      },
      {
        approver: '钱七',
        role: '部门经理',
        status: '审批通过',
        comment: '同意采购',
        date: '2024-01-17 11:00:00'
      },
      {
        approver: '孙八',
        role: '采购部',
        status: '采购完成',
        comment: '已采购入库',
        date: '2024-01-20 09:00:00'
      }
    ],
    createdAt: '2024-01-17T08:00:00Z',
    updatedAt: '2024-01-20T08:00:00Z'
  },
  {
    _id: '4',
    requestNumber: 'PR20240118001',
    requestDate: '2024-01-18',
    applicant: '张三',
    department: '维修部',
    status: '已拒绝',
    priority: '普通',
    totalAmount: 5600.00,
    items: [
      {
        partNumber: 'PART007',
        partName: '电瓶',
        partSpec: 'BAT-5678',
        quantity: 8,
        unit: '个',
        unitPrice: 700.00,
        totalPrice: 5600.00,
        reason: '设备电瓶更换'
      }
    ],
    supplier: '瓦尔塔电池',
    expectedDate: '2024-01-28',
    reason: '设备电瓶更新',
    attachments: [],
    approvalHistory: [
      {
        approver: '张三',
        role: '申请人',
        status: '提交',
        comment: '电瓶更换申请',
        date: '2024-01-18 13:45:00'
      },
      {
        approver: '李四',
        role: '部门经理',
        status: '已拒绝',
        comment: '预算不足，暂缓采购',
        date: '2024-01-18 15:20:00'
      }
    ],
    createdAt: '2024-01-18T08:00:00Z',
    updatedAt: '2024-01-18T08:00:00Z'
  }
];

// 供应商数据
const suppliers = [
  {
    _id: '1',
    supplierCode: 'SUP001',
    supplierName: '卡特彼勒配件中心',
    contactPerson: '张经理',
    phone: '13800138001',
    email: 'cat.parts@example.com',
    address: '北京市朝阳区工业园A区1号',
    supplyCategories: ['发动机配件', '液压系统', '滤清器'],
    status: '合作中',
    rating: 5,
    paymentTerms: '月结30天',
    createdAt: '2024-01-01T08:00:00Z'
  },
  {
    _id: '2',
    supplierCode: 'SUP002',
    supplierName: '徐工配件',
    contactPerson: '李总监',
    phone: '13800138002',
    email: 'xg.parts@example.com',
    address: '江苏省徐州市工程机械园',
    supplyCategories: ['传动系统', '制动系统', '液压系统'],
    status: '合作中',
    rating: 4,
    paymentTerms: '月结45天',
    createdAt: '2024-01-01T08:00:00Z'
  },
  {
    _id: '3',
    supplierCode: 'SUP003',
    supplierName: '壳牌润滑油',
    contactPerson: '王经理',
    phone: '13800138003',
    email: 'shell.lube@example.com',
    address: '上海市浦东新区化工区',
    supplyCategories: ['润滑油'],
    status: '合作中',
    rating: 5,
    paymentTerms: '现结',
    createdAt: '2024-01-01T08:00:00Z'
  },
  {
    _id: '4',
    supplierCode: 'SUP004',
    supplierName: '潍柴动力',
    contactPerson: '赵工程师',
    phone: '13800138004',
    email: 'weichai@example.com',
    address: '山东省潍坊市动力产业园',
    supplyCategories: ['发动机配件', '滤清器'],
    status: '合作中',
    rating: 4,
    paymentTerms: '月结30天',
    createdAt: '2024-01-01T08:00:00Z'
  },
  {
    _id: '5',
    supplierCode: 'SUP005',
    supplierName: '瓦尔塔电池',
    contactPerson: '钱主管',
    phone: '13800138005',
    email: 'varta.battery@example.com',
    address: '广东省深圳市电池工业园',
    supplyCategories: ['电气系统'],
    status: '合作中',
    rating: 4,
    paymentTerms: '月结60天',
    createdAt: '2024-01-01T08:00:00Z'
  }
];

class PurchaseRequestModel {
  // 获取所有采购申请
  static find(query = {}) {
    let requests = [...purchaseRequests];
    
    // 应用筛选条件
    if (query.status) {
      requests = requests.filter(req => req.status === query.status);
    }
    if (query.priority) {
      requests = requests.filter(req => req.priority === query.priority);
    }
    if (query.applicant) {
      requests = requests.filter(req => req.applicant.includes(query.applicant));
    }
    if (query.requestNumber) {
      requests = requests.filter(req => req.requestNumber.includes(query.requestNumber));
    }
    
    return Promise.resolve(requests);
  }

  // 获取采购申请数量
  static countDocuments(query = {}) {
    return this.find(query).then(requests => requests.length);
  }

  // 根据ID查找采购申请
  static findById(id) {
    const request = purchaseRequests.find(req => req._id === id);
    return Promise.resolve(request || null);
  }

  // 创建采购申请
  static create(data) {
    const newRequest = {
      ...data,
      _id: Date.now().toString(),
      requestNumber: `PR${new Date().getTime()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      approvalHistory: [
        {
          approver: data.applicant || '系统用户',
          role: '申请人',
          status: '提交',
          comment: '申请已提交',
          date: new Date().toLocaleString('zh-CN')
        }
      ]
    };
    purchaseRequests.push(newRequest);
    return Promise.resolve(newRequest);
  }

  // 更新采购申请
  static findByIdAndUpdate(id, update) {
    const index = purchaseRequests.findIndex(req => req._id === id);
    if (index !== -1) {
      purchaseRequests[index] = {
        ...purchaseRequests[index],
        ...update,
        updatedAt: new Date().toISOString()
      };
      
      // 如果有审批记录，添加到历史
      if (update.approvalHistory) {
        purchaseRequests[index].approvalHistory = [
          ...purchaseRequests[index].approvalHistory,
          ...update.approvalHistory
        ];
      }
      
      return Promise.resolve(purchaseRequests[index]);
    }
    return Promise.resolve(null);
  }

  // 删除采购申请
  static findByIdAndDelete(id) {
    const index = purchaseRequests.findIndex(req => req._id === id);
    if (index !== -1) {
      const deleted = purchaseRequests.splice(index, 1)[0];
      return Promise.resolve(deleted);
    }
    return Promise.resolve(null);
  }
}

class SupplierModel {
  // 获取所有供应商
  static find(query = {}) {
    let supplierList = [...suppliers];
    
    // 应用筛选条件
    if (query.status) {
      supplierList = supplierList.filter(sup => sup.status === query.status);
    }
    if (query.supplierName) {
      supplierList = supplierList.filter(sup => sup.supplierName.includes(query.supplierName));
    }
    
    return Promise.resolve(supplierList);
  }

  // 获取供应商数量
  static countDocuments(query = {}) {
    return this.find(query).then(suppliers => suppliers.length);
  }

  // 根据ID查找供应商
  static findById(id) {
    const supplier = suppliers.find(sup => sup._id === id);
    return Promise.resolve(supplier || null);
  }

  // 创建供应商
  static create(data) {
    const newSupplier = {
      ...data,
      _id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    suppliers.push(newSupplier);
    return Promise.resolve(newSupplier);
  }

  // 更新供应商
  static findByIdAndUpdate(id, update) {
    const index = suppliers.findIndex(sup => sup._id === id);
    if (index !== -1) {
      suppliers[index] = {
        ...suppliers[index],
        ...update
      };
      return Promise.resolve(suppliers[index]);
    }
    return Promise.resolve(null);
  }

  // 删除供应商
  static findByIdAndDelete(id) {
    const index = suppliers.findIndex(sup => sup._id === id);
    if (index !== -1) {
      const deleted = suppliers.splice(index, 1)[0];
      return Promise.resolve(deleted);
    }
    return Promise.resolve(null);
  }
}

module.exports = { PurchaseRequestModel, SupplierModel };
