// 内存模拟数据
const mockData = {
  maintenanceRecords: [
    {
      _id: '1',
      equipmentId: 'EQ001',
      equipmentName: '卡特彼勒挖掘机-001',
      equipmentType: '挖掘机',
      maintenanceType: '日常保养',
      maintenanceDate: '2024-01-10',
      nextMaintenanceDate: '2024-02-10',
      maintenancePerson: '张三',
      cost: 1500,
      description: '更换机油、滤清器',
      status: '已完成',
      priority: '中',
      createdAt: '2024-01-10T08:00:00Z',
      updatedAt: '2024-01-10T08:00:00Z'
    },
    {
      _id: '2',
      equipmentId: 'EQ002',
      equipmentName: '徐工起重机-005',
      equipmentType: '起重机',
      maintenanceType: '定期维修',
      maintenanceDate: '2024-01-15',
      nextMaintenanceDate: '2024-04-15',
      maintenancePerson: '李四',
      cost: 3200,
      description: '液压系统检查维修',
      status: '已完成',
      priority: '高',
      createdAt: '2024-01-15T08:00:00Z',
      updatedAt: '2024-01-15T08:00:00Z'
    },
    {
      _id: '3',
      equipmentId: 'EQ003',
      equipmentName: '山推推土机-003',
      equipmentType: '推土机',
      maintenanceType: '故障维修',
      maintenanceDate: '2024-01-20',
      nextMaintenanceDate: '2024-03-20',
      maintenancePerson: '王五',
      cost: 5800,
      description: '发动机故障维修',
      status: '待执行',
      priority: '紧急',
      createdAt: '2024-01-20T08:00:00Z',
      updatedAt: '2024-01-20T08:00:00Z'
    },
    {
      _id: '4',
      equipmentId: 'EQ004',
      equipmentName: '装载机-008',
      equipmentType: '装载机',
      maintenanceType: '年度检验',
      maintenanceDate: '2024-01-25',
      nextMaintenanceDate: '2024-02-25',
      maintenancePerson: '赵六',
      cost: 800,
      description: '年度安全检验',
      status: '待执行',
      priority: '中',
      createdAt: '2024-01-25T08:00:00Z',
      updatedAt: '2024-01-25T08:00:00Z'
    }
  ],
  partsInventory: [
    {
      _id: '1',
      partNumber: 'PART001',
      partName: '发动机机油滤清器',
      partSpec: 'CAT-1234',
      category: '滤清器',
      unit: '个',
      currentStock: 25,
      minStock: 10,
      maxStock: 100,
      supplier: '卡特彼勒配件',
      unitPrice: 85.50,
      totalValue: 2137.50,
      location: 'A区-1架',
      status: '正常',
      createdAt: '2024-01-01T08:00:00Z',
      updatedAt: '2024-01-01T08:00:00Z'
    },
    {
      _id: '2',
      partNumber: 'PART002',
      partName: '液压油管',
      partSpec: 'HYD-5678',
      category: '液压系统',
      unit: '根',
      currentStock: 8,
      minStock: 15,
      maxStock: 50,
      supplier: '徐工液压',
      unitPrice: 320.00,
      totalValue: 2560.00,
      location: 'B区-2架',
      status: '库存预警',
      createdAt: '2024-01-01T08:00:00Z',
      updatedAt: '2024-01-01T08:00:00Z'
    },
    {
      _id: '3',
      partNumber: 'PART003',
      partName: '柴油滤清器',
      partSpec: 'FIL-9012',
      category: '滤清器',
      unit: '个',
      currentStock: 0,
      minStock: 5,
      maxStock: 30,
      supplier: '潍柴动力',
      unitPrice: 45.00,
      totalValue: 0,
      location: 'A区-3架',
      status: '缺货',
      createdAt: '2024-01-01T08:00:00Z',
      updatedAt: '2024-01-01T08:00:00Z'
    }
  ]
};

// 模拟数据库连接
const connectDB = async () => {
  console.log('使用内存数据模拟模式...');
  return true;
};

// 获取数据访问方法
const getMaintenanceModel = () => {
  return {
    find: (query = {}) => {
      let records = [...mockData.maintenanceRecords];
      
      // 应用筛选条件
      if (query.equipmentId) {
        records = records.filter(record => record.equipmentId.includes(query.equipmentId));
      }
      if (query.status) {
        records = records.filter(record => record.status === query.status);
      }
      if (query.maintenanceType) {
        records = records.filter(record => record.maintenanceType === query.maintenanceType);
      }
      
      return Promise.resolve(records);
    },
    countDocuments: (query = {}) => {
      let records = [...mockData.maintenanceRecords];
      
      if (query.equipmentId) {
        records = records.filter(record => record.equipmentId.includes(query.equipmentId));
      }
      if (query.status) {
        records = records.filter(record => record.status === query.status);
      }
      if (query.maintenanceType) {
        records = records.filter(record => record.maintenanceType === query.maintenanceType);
      }
      
      return Promise.resolve(records.length);
    },
    findById: (id) => {
      const record = mockData.maintenanceRecords.find(r => r._id === id);
      return Promise.resolve(record || null);
    },
    findByIdAndUpdate: (id, update) => {
      const index = mockData.maintenanceRecords.findIndex(r => r._id === id);
      if (index !== -1) {
        mockData.maintenanceRecords[index] = { 
          ...mockData.maintenanceRecords[index], 
          ...update,
          updatedAt: new Date().toISOString()
        };
        return Promise.resolve(mockData.maintenanceRecords[index]);
      }
      return Promise.resolve(null);
    },
    findByIdAndDelete: (id) => {
      const index = mockData.maintenanceRecords.findIndex(r => r._id === id);
      if (index !== -1) {
        const deleted = mockData.maintenanceRecords.splice(index, 1)[0];
        return Promise.resolve(deleted);
      }
      return Promise.resolve(null);
    },
    create: (data) => {
      const newRecord = { 
        ...data, 
        _id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      mockData.maintenanceRecords.push(newRecord);
      return Promise.resolve(newRecord);
    }
  };
};

const getPartsModel = () => {
  return {
    find: (query = {}) => {
      let parts = [...mockData.partsInventory];
      
      // 应用筛选条件
      if (query.category) {
        parts = parts.filter(part => part.category === query.category);
      }
      if (query.status) {
        parts = parts.filter(part => part.status === query.status);
      }
      if (query.search) {
        const search = query.search.toLowerCase();
        parts = parts.filter(part => 
          part.partNumber.toLowerCase().includes(search) || 
          part.partName.toLowerCase().includes(search) ||
          part.partSpec.toLowerCase().includes(search)
        );
      }
      
      return Promise.resolve(parts);
    },
    countDocuments: (query = {}) => {
      let parts = [...mockData.partsInventory];
      
      if (query.category) {
        parts = parts.filter(part => part.category === query.category);
      }
      if (query.status) {
        parts = parts.filter(part => part.status === query.status);
      }
      if (query.search) {
        const search = query.search.toLowerCase();
        parts = parts.filter(part => 
          part.partNumber.toLowerCase().includes(search) || 
          part.partName.toLowerCase().includes(search) ||
          part.partSpec.toLowerCase().includes(search)
        );
      }
      
      return Promise.resolve(parts.length);
    },
    findOne: (query) => {
      if (query.partNumber) {
        const part = mockData.partsInventory.find(p => p.partNumber === query.partNumber);
        return Promise.resolve(part || null);
      }
      return Promise.resolve(null);
    },
    findById: (id) => {
      const part = mockData.partsInventory.find(p => p._id === id);
      return Promise.resolve(part || null);
    },
    findByIdAndUpdate: (id, update) => {
      const index = mockData.partsInventory.findIndex(p => p._id === id);
      if (index !== -1) {
        mockData.partsInventory[index] = { 
          ...mockData.partsInventory[index], 
          ...update,
          updatedAt: new Date().toISOString()
        };
        return Promise.resolve(mockData.partsInventory[index]);
      }
      return Promise.resolve(null);
    },
    findByIdAndDelete: (id) => {
      const index = mockData.partsInventory.findIndex(p => p._id === id);
      if (index !== -1) {
        const deleted = mockData.partsInventory.splice(index, 1)[0];
        return Promise.resolve(deleted);
      }
      return Promise.resolve(null);
    },
    create: (data) => {
      const newPart = { 
        ...data, 
        _id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      mockData.partsInventory.push(newPart);
      return Promise.resolve(newPart);
    },
    aggregate: () => {
      // 模拟分类统计
      const categoryStats = [
        { _id: '滤清器', count: 2, totalValue: 2137.50 },
        { _id: '液压系统', count: 1, totalValue: 2560.00 }
      ];
      return Promise.resolve(categoryStats);
    }
  };
};

module.exports = { connectDB, getMaintenanceModel, getPartsModel };
