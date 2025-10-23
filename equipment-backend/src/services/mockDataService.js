class MockDataService {
  constructor() {
    this.maintenanceRecords = [
      {
        _id: '1',
        equipmentId: 'EQ001',
        equipmentName: '卡特彼勒挖掘机-001',
        equipmentType: '挖掘机',
        maintenanceType: '日常保养',
        maintenanceDate: '2024-01-10',
        nextMaintenanceDate: '2024-02-10',
        maintenancePerson: '张工',
        cost: 1500,
        description: '更换机油、检查液压系统',
        status: '已完成',
        priority: '中',
        partsUsed: [
          {
            partName: '机油',
            partSpec: '15W-40',
            quantity: 2,
            unit: '桶',
            cost: 800
          }
        ],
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
        maintenancePerson: '李工',
        cost: 3200,
        description: '检查钢丝绳、润滑系统维护',
        status: '已完成',
        priority: '高',
        partsUsed: [
          {
            partName: '钢丝绳',
            partSpec: 'Φ18mm',
            quantity: 1,
            unit: '卷',
            cost: 1800
          }
        ],
        createdAt: '2024-01-15T09:00:00Z',
        updatedAt: '2024-01-15T09:00:00Z'
      }
    ];
    this.nextId = 3;
  }

  async find(query = {}) {
    let records = [...this.maintenanceRecords];
    
    if (query.equipmentId) {
      records = records.filter(record => 
        record.equipmentId.includes(query.equipmentId)
      );
    }
    
    if (query.status) {
      records = records.filter(record => record.status === query.status);
    }
    
    if (query.maintenanceType) {
      records = records.filter(record => record.maintenanceType === query.maintenanceType);
    }
    
    return records.sort((a, b) => new Date(b.maintenanceDate) - new Date(a.maintenanceDate));
  }

  async create(data) {
    const newRecord = {
      _id: String(this.nextId++),
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    this.maintenanceRecords.push(newRecord);
    return newRecord;
  }

  async findByIdAndUpdate(id, data) {
    const index = this.maintenanceRecords.findIndex(record => record._id === id);
    if (index === -1) return null;
    
    this.maintenanceRecords[index] = {
      ...this.maintenanceRecords[index],
      ...data,
      updatedAt: new Date().toISOString()
    };
    
    return this.maintenanceRecords[index];
  }

  async findByIdAndDelete(id) {
    const index = this.maintenanceRecords.findIndex(record => record._id === id);
    if (index === -1) return null;
    
    return this.maintenanceRecords.splice(index, 1)[0];
  }

  async countDocuments(query = {}) {
    const records = await this.find(query);
    return records.length;
  }

  async getStats() {
    const records = await this.find();
    const total = records.length;
    const completed = records.filter(r => r.status === '已完成').length;
    const pending = records.filter(r => r.status === '待执行').length;
    const overdue = records.filter(r => r.status === '已过期').length;
    
    const sevenDaysLater = new Date();
    sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);
    const upcoming = records.filter(record => {
      const nextDate = new Date(record.nextMaintenanceDate);
      return nextDate <= sevenDaysLater && nextDate >= new Date() && record.status === '待执行';
    }).length;

    return { total, completed, pending, overdue, upcoming };
  }

  async getAlerts() {
    const records = await this.find({ status: '待执行' });
    const today = new Date();
    
    return records.map(record => {
      const dueDate = new Date(record.nextMaintenanceDate);
      const remainingDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
      
      let level = 'low';
      if (remainingDays <= 0) level = 'high';
      else if (remainingDays <= 3) level = 'high';
      else if (remainingDays <= 7) level = 'medium';

      return {
        id: record._id,
        equipmentName: record.equipmentName,
        equipmentId: record.equipmentId,
        maintenanceType: record.maintenanceType,
        dueDate: record.nextMaintenanceDate,
        remainingDays,
        level
      };
    }).filter(alert => alert.remainingDays <= 7)
      .sort((a, b) => a.remainingDays - b.remainingDays)
      .slice(0, 10);
  }
}

module.exports = MockDataService;
