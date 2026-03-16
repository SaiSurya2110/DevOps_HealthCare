const mongoose = require('mongoose');

const simulationRunSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  // Paper: lambda = 0.125, 0.25, 0.50 persons/hour
  arrivalRate: { type: Number, required: true, default: 0.25 },
  // Paper: overtime penalty coefficient C (1 to 20000)
  overtimePenaltyCoeff: { type: Number, default: 1000 },
  // Paper: planning horizon T days
  planningHorizonDays: { type: Number, default: 7 },
  totalPatients: { type: Number, default: 240 },
  replications: { type: Number, default: 20 },
  // Approach: RA (MIP), FIH, BIH
  approach: { type: String, enum: ['RA', 'FIH', 'BIH'], default: 'RA' },
  // Results per day
  dailyResults: [{
    day: Number,
    servedPatients: Number,
    postponedPatients: Number,
    overtimeHours: Number,
    avgWaitingTime: Number,
    emergentArrivals: Number,
    totalPrizeScore: Number
  }],
  // Aggregate results
  results: {
    avgServedPatients: { type: Number, default: 0 },
    avgPostponedPatients: { type: Number, default: 0 },
    avgOvertimeHours: { type: Number, default: 0 },
    avgWaitingTimeHours: { type: Number, default: 0 },
    totalEmergentArrivals: { type: Number, default: 0 },
    totalPrizeScore: { type: Number, default: 0 }
  },
  status: { type: String, enum: ['pending', 'running', 'completed', 'failed'], default: 'pending' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  completedAt: { type: Date }
});

module.exports = mongoose.model('SimulationRun', simulationRunSchema);
