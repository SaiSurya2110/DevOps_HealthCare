const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  patientId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  address: { type: String, required: true },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  // Paper: priority 1–5 scale, higher = more urgent
  priorityScore: { type: Number, min: 1, max: 5, required: true },
  // Paper: Type-1 = urgent (cannot postpone), Type-2 = regular
  patientType: { type: String, enum: ['Type-1', 'Type-2'], default: 'Type-2' },
  // Paper: estimated service time 20–30 min
  serviceTime: { type: Number, default: 25, min: 5, max: 120 }, // minutes
  condition: {
    type: String,
    enum: ['Critical', 'Serious', 'Moderate', 'Stable', 'Recovering'],
    default: 'Stable'
  },
  timeWindow: {
    start: { type: String, default: '09:00' },
    end: { type: String, default: '17:00' }
  },
  // Paper: elapsed days since request, increases priority
  elapsedDays: { type: Number, default: 0 },
  isPostponed: { type: Boolean, default: false },
  postponedCount: { type: Number, default: 0 },
  assignedNurse: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  scheduledDate: { type: Date },
  status: {
    type: String,
    enum: ['Waiting', 'Scheduled', 'Visited', 'Postponed', 'Urgent'],
    default: 'Waiting'
  },
  notes: { type: String },
  // Paper: dynamic priority formula: WH + C * ED * WCr
  dynamicPriority: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Paper formula: Priority = WH + C * ED * WCr
patientSchema.methods.calculateDynamicPriority = function (WH = 8, C = 1, WCr = 1) {
  this.dynamicPriority = WH + C * this.elapsedDays * WCr;
  return this.dynamicPriority;
};

patientSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  this.calculateDynamicPriority();
  next();
});

module.exports = mongoose.model('Patient', patientSchema);
