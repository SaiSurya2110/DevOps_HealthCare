const Patient = require('../models/Patient');
const SimulationRun = require('../models/SimulationRun');

exports.index = async (req, res) => {
  try {
    const [totalPatients, urgentPatients, postponedPatients, recentRuns] = await Promise.all([
      Patient.countDocuments(),
      Patient.countDocuments({ patientType: 'Type-1' }),
      Patient.countDocuments({ status: 'Postponed' }),
      SimulationRun.find({ createdBy: req.session.user.id }).sort({ createdAt: -1 }).limit(5)
    ]);

    const priorityDist = await Patient.aggregate([
      { $group: { _id: '$priorityScore', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    const statusDist = await Patient.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const conditionDist = await Patient.aggregate([
      { $group: { _id: '$condition', count: { $sum: 1 } } }
    ]);

    const topUrgentPatients = await Patient.find({ patientType: 'Type-1' }).sort({ priorityScore: -1 }).limit(5);

    res.render('pages/dashboard', {
      title: 'Dashboard — HHC',
      stats: { totalPatients, urgentPatients, postponedPatients, totalRuns: recentRuns.length },
      priorityDist, statusDist, conditionDist,
      recentRuns, topUrgentPatients
    });
  } catch (err) {
    console.error(err);
    res.render('pages/dashboard', {
      title: 'Dashboard — HHC',
      stats: { totalPatients: 0, urgentPatients: 0, postponedPatients: 0, totalRuns: 0 },
      priorityDist: [], statusDist: [], conditionDist: [],
      recentRuns: [], topUrgentPatients: []
    });
  }
};

exports.getStats = async (req, res) => {
  try {
    const stats = {
      totalPatients: await Patient.countDocuments(),
      urgentPatients: await Patient.countDocuments({ patientType: 'Type-1' }),
      postponedPatients: await Patient.countDocuments({ status: 'Postponed' }),
      waitingPatients: await Patient.countDocuments({ status: 'Waiting' })
    };
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
