const mongoose = require('mongoose');

const partsInboundSchema = new mongoose.Schema({
  inboundNumber: {
    type: String,
    required: true,
    unique: true
  },
  partNumber: {
    type: String,
    required: true
  },
  partName: {
    type: String,
    required: true
  },
  partSpec: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  unit: {
    type: String,
    required: true
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  supplier: {
    type: String,
    required: true
  },
  purchaseOrder: String,
  inboundDate: {
    type: Date,
    required: true
  },
  receiver: {
    type: String,
    required: true
  },
  storageLocation: {
    type: String,
    required: true
  },
  notes: String,
  status: {
    type: String,
    enum: ['待入库', '已入库', '已取消'],
    default: '待入库'
  },
  createdBy: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

// 生成入库单号
partsInboundSchema.pre('save', function(next) {
  if (!this.inboundNumber) {
    const timestamp = new Date().getTime();
    const random = Math.floor(Math.random() * 1000);
    this.inboundNumber = `IN${timestamp}${random}`;
  }
  next();
});

module.exports = mongoose.model('PartsInbound', partsInboundSchema);
