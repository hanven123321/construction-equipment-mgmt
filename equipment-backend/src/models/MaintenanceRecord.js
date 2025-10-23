const mongoose = require('mongoose');

const maintenanceRecordSchema = new mongoose.Schema({
  equipmentId: { 
    type: String, 
    required: true,
    index: true
  },
  equipmentName: { 
    type: String, 
    required: true 
  },
  equipmentType: {
    type: String,
    required: true
  },
  maintenanceType: { 
    type: String, 
    required: true, 
    enum: ['日常保养', '定期维修', '故障维修', '大修', '年度检验', '预防性维护'] 
  },
  maintenanceDate: { 
    type: Date, 
    required: true 
  },
  nextMaintenanceDate: { 
    type: Date, 
    required: true 
  },
  maintenancePerson: { 
    type: String, 
    required: true 
  },
  cost: { 
    type: Number, 
    default: 0 
  },
  description: { 
    type: String 
  },
  status: { 
    type: String, 
    enum: ['已完成', '待执行', '已过期'], 
    default: '待执行' 
  },
  priority: {
    type: String,
    enum: ['低', '中', '高', '紧急'],
    default: '中'
  },
  partsUsed: [{
    partName: String,
    partSpec: String,
    quantity: Number,
    unit: String,
    cost: Number
  }],
  attachments: [{
    filename: String,
    originalName: String,
    path: String,
    uploadDate: {
      type: Date,
      default: Date.now
    }
  }],
  createdBy: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

// 创建索引
maintenanceRecordSchema.index({ equipmentId: 1, maintenanceDate: -1 });
maintenanceRecordSchema.index({ nextMaintenanceDate: 1 });
maintenanceRecordSchema.index({ status: 1 });

module.exports = mongoose.model('MaintenanceRecord', maintenanceRecordSchema);
