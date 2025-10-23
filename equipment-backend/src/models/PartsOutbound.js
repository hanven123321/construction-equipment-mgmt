const mongoose = require('mongoose');

const partsOutboundSchema = new mongoose.Schema({
  outboundNumber: {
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
  outboundDate: {
    type: Date,
    required: true
  },
  recipient: {
    type: String,
    required: true
  },
  recipientDepartment: String,
  equipmentId: String,
  maintenanceRecordId: String,
  purpose: {
    type: String,
    required: true
  },
  issuer: {
    type: String,
    required: true
  },
  notes: String,
  status: {
    type: String,
    enum: ['待出库', '已出库', '已取消'],
    default: '待出库'
  },
  createdBy: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

// 生成出库单号
partsOutboundSchema.pre('save', function(next) {
  if (!this.outboundNumber) {
    const timestamp = new Date().getTime();
    const random = Math.floor(Math.random() * 1000);
    this.outboundNumber = `OUT${timestamp}${random}`;
  }
  next();
});

module.exports = mongoose.model('PartsOutbound', partsOutboundSchema);
