// 内存模拟数据
const mockData = {
  equipmentList: [
    {
      _id: 'EQ001',
      equipmentId: 'EQ001',
      equipmentName: '卡特彼勒挖掘机-001',
      equipmentType: '挖掘机',
      ownership: '自有设备',
      status: '在用',
      purchaseDate: '2023-01-15',
      createdAt: '2023-01-15T08:00:00Z'
    },
    {
      _id: 'EQ002', 
      equipmentId: 'EQ002',
      equipmentName: '徐工起重机-005',
      equipmentType: '起重机',
      ownership: '自有设备',
      status: '在用',
      purchaseDate: '2023-02-20',
      createdAt: '2023-02-20T08:00:00Z'
    },
    {
      _id: 'EQ003',
      equipmentId: 'EQ003',
      equipmentName: '山推推土机-003',
      equipmentType: '推土机', 
      ownership: '自有设备',
      status: '在用',
      purchaseDate: '2023-03-10',
      createdAt: '2023-03-10T08:00:00Z'
    },
    {
      _id: 'EQ004',
      equipmentId: 'EQ004',
      equipmentName: '装载机-008',
      equipmentType: '装载机',
      ownership: '外租设备',
      status: '在用',
      purchaseDate: '2023-04-05',
      createdAt: '2023-04-05T08:00:00Z'
    }
  ],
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
      equipmentId: 'EQ001',
      equipmentName: '卡特彼勒挖掘机-001',
      equipmentType: '挖掘机',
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
      equipmentId: 'EQ003',
      equipmentName: '山推推土机-003',
      equipmentType: '推土机',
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
    },
    {
      _id: '5',
      equipmentId: 'EQ002',
      equipmentName: '徐工起重机-005',
      equipmentType: '起重机', 
      maintenanceType: '大修',
      maintenanceDate: '2023-12-15',
      nextMaintenanceDate: '2024-01-15',
      maintenancePerson: '钱七',
      cost: 12000,
      description: '设备大修',
      status: '已过期',
      priority: '高',
      createdAt: '2023-12-15T08:00:00Z',
      updatedAt: '2023-12-15T08:00:00Z'
    }
  ],
  partsInventory: [
    // 原有配件数据保持不变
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
    }
  ]
};

// 模拟数据库连接
const connectDB = async () => {
  console.log('使用内存数据模拟模式...');
  return true;
};

// 获取设备模型
const getEquipmentModel = () => {
  return {
    find: (query = {}) => {
      let equipment = [...mockData.equipmentList];
      
      // 应用筛选条件
      if (query.ownership) {
        equipment = equipment.filter(eq => eq.ownership === query.ownership);
      }
      if (query.status) {
        equipment = equipment.filter(eq => eq.status === query.status);
      }
      if (query.equipmentId) {
        equipment = equipment.filter(eq => eq.equipmentId.includes(query.equipmentId));
      }
      
      return Promise.resolve(equipment);
    },
    findById: (id) => {
      const equipment = mockData.equipmentList.find(eq => eq._id === id);
      return Promise.resolve(equipment || null);
    },
    create: (data) => {
      const newEquipment = { 
        ...data, 
        _id: data.equipmentId || Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      mockData.equipmentList.push(newEquipment);
      return Promise.resolve(newEquipment);
    }
  };
};

// 获取维保记录模型（保持不变）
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

// 获取配件模型（保持不变）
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
        { _id: '滤清器', count: 1, totalValue: 2137.50 },
        { _id: '液压系统', count: 1, totalValue: 2560.00 }
      ];
      return Promise.resolve(categoryStats);
    }
  };
};

module.exports = { connectDB, getEquipmentModel, getMaintenanceModel, getPartsModel };
