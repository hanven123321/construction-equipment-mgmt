const mongoose = require('mongoose');

const partsInventorySchema = new mongoose.Schema({
  partNumber: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  partName: {
    type: String,
    required: true
  },
  partSpec: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['发动机配件', '液压系统', '电气系统', '传动系统', '制动系统', '轮胎轮毂', '滤清器', '润滑油', '工具附件', '其他']
  },
  unit: {
    type: String,
    required: true
  },
  currentStock: {
    type: Number,
    required: true,
    min: 0
  },
  minStock: {
    type: Number,
    required: true,
    min: 0
  },
  maxStock: {
    type: Number,
    required: true,
    min: 0
  },
  supplier: {
    type: String,
    required: true
  },
  supplierContact: String,
  unitPrice: {
    type: Number,
    required: true,
    min: 0
  },
  totalValue: {
    type: Number,
    default: 0
  },
  location: {
    type: String,
    required: true
  },
  shelfNumber: String,
  notes: String,
  status: {
    type: String,
    enum: ['正常', '缺货', '库存预警', '停用'],
    default: '正常'
  },
  lastInboundDate: Date,
  lastOutboundDate: Date,
  createdBy: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

// 计算库存总值
partsInventorySchema.pre('save', function(next) {
  this.totalValue = this.currentStock * this.unitPrice;
  next();
});

// 创建索引
partsInventorySchema.index({ partNumber: 1 });
partsInventorySchema.index({ category: 1 });
partsInventorySchema.index({ status: 1 });
partsInventorySchema.index({ currentStock: 1 });

module.exports = mongoose.model('PartsInventory', partsInventorySchema);
