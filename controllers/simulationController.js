const SimulationRun = require('../models/SimulationRun');

// Paper: truncated Poisson process for emergent arrivals
function poissonArrival(lambda, maxPerInterval = 2) {
  // Generate number of arrivals in 2-hour interval using Poisson
  const L = Math.exp(-lambda * 2); // 2-hour interval
  let k = 0, p = 1;
  do { k++; p *= Math.random(); } while (p > L);
  return Math.min(k - 1, maxPerInterval);
}

// Paper: Priority = WH + C * ED * WCr
function calcDynamicPriority(baseScore, elapsedDays, C = 1, WH = 8, WCr = 1) {
  return baseScore + WH + C * elapsedDays * WCr;
}

// Simulate one day — returns metrics for that day
function simulateDay(patients, lambda, overtimeCoeff, approach) {
  const SHIFT_START = 9 * 60;   // 9:00 in minutes
  const SHIFT_END = 17 * 60;    // 17:00
  const MAX_OVERTIME = 2 * 60;  // 2 hours
  const REOPT_TIMES = [11 * 60, 13 * 60, 15 * 60]; // 11:00, 13:00, 15:00

  let currentTime = SHIFT_START;
  let servedPatients = 0;
  let postponedPatients = 0;
  let totalOvertimeMinutes = 0;
  let totalWaitingTime = 0;
  let emergentArrivals = 0;
  let totalPrize = 0;

  // Sort patients by priority desc
  let schedule = [...patients].sort((a, b) => b.priorityScore - a.priorityScore);

  for (const reoptTime of REOPT_TIMES) {
    const emergent = poissonArrival(lambda);
    emergentArrivals += emergent;

    // Generate emergent patients
    const emergentList = Array.from({ length: emergent }, (_, i) => ({
      priorityScore: 5,
      patientType: 'Type-1',
      serviceTime: 20 + Math.floor(Math.random() * 11),
      arrivalTime: reoptTime - Math.floor(Math.random() * 60),
      elapsedDays: 0
    }));

    if (emergent > 0) {
      // Compute waiting time for emergent patients
      if (approach === 'FIH') {
        // FIH: insert immediately after current visit
        emergentList.forEach(ep => {
          const wait = Math.max(0, (currentTime - ep.arrivalTime) / 60);
          totalWaitingTime += wait;
        });
      } else {
        // RA / BIH: patients wait until reoptimization time
        emergentList.forEach(ep => {
          const wait = Math.max(0, (reoptTime - ep.arrivalTime) / 60);
          totalWaitingTime += wait;
        });
      }

      // Insert emergent patients into schedule
      if (approach === 'FIH') {
        schedule = [...emergentList, ...schedule];
      } else if (approach === 'BIH' || approach === 'RA') {
        // Best insertion — add to front (high priority)
        schedule = [...emergentList, ...schedule];
      }
    }

    // Process visits up to reopt time
    while (schedule.length > 0 && currentTime < reoptTime) {
      const p = schedule.shift();
      const finishTime = currentTime + p.serviceTime;
      if (finishTime <= SHIFT_END + MAX_OVERTIME) {
        servedPatients++;
        totalPrize += p.priorityScore;
        currentTime = finishTime + 10; // 10 min travel avg
        if (finishTime > SHIFT_END) {
          totalOvertimeMinutes += finishTime - SHIFT_END;
        }
      } else {
        postponedPatients++;
        schedule.push({ ...p, elapsedDays: (p.elapsedDays || 0) + 1 });
      }
    }
  }

  // Process remaining after last reopt
  while (schedule.length > 0) {
    const p = schedule.shift();
    const finishTime = currentTime + p.serviceTime;
    if (finishTime <= SHIFT_END + MAX_OVERTIME) {
      servedPatients++;
      totalPrize += p.priorityScore;
      currentTime = finishTime + 10;
      if (finishTime > SHIFT_END) totalOvertimeMinutes += finishTime - SHIFT_END;
    } else {
      postponedPatients++;
    }
  }

  const avgWaitingTime = emergentArrivals > 0 ? totalWaitingTime / emergentArrivals : 0;
  const overtimeHours = Math.min(totalOvertimeMinutes / 60, 2);

  return { servedPatients, postponedPatients, overtimeHours, avgWaitingTime, emergentArrivals, totalPrizeScore: totalPrize };
}

// Run full simulation (T days × N replications)
function runFullSimulation(config) {
  const { arrivalRate, overtimePenaltyCoeff, planningHorizonDays, totalPatients, replications, approach } = config;

  // Generate patient pool
  const patients = Array.from({ length: totalPatients }, (_, i) => ({
    id: i,
    priorityScore: Math.floor(Math.random() * 5) + 1,
    patientType: Math.random() < 0.15 ? 'Type-1' : 'Type-2',
    serviceTime: 20 + Math.floor(Math.random() * 11),
    elapsedDays: 0
  }));

  const allDailyResults = [];

  for (let rep = 0; rep < replications; rep++) {
    for (let day = 1; day <= planningHorizonDays; day++) {
      // ~56.51% of patients scheduled per paper
      const dayPatients = patients.filter(() => Math.random() < 0.5651);
      const result = simulateDay(dayPatients, arrivalRate, overtimePenaltyCoeff, approach);
      allDailyResults.push({ day, rep, ...result });
    }
  }

  // Aggregate by day (average over replications)
  const dailyResults = [];
  for (let day = 1; day <= planningHorizonDays; day++) {
    const dayData = allDailyResults.filter(r => r.day === day);
    const avg = (key) => dayData.reduce((s, r) => s + r[key], 0) / dayData.length;
    dailyResults.push({
      day,
      servedPatients: Math.round(avg('servedPatients')),
      postponedPatients: Math.round(avg('postponedPatients')),
      overtimeHours: parseFloat(avg('overtimeHours').toFixed(2)),
      avgWaitingTime: parseFloat(avg('avgWaitingTime').toFixed(2)),
      emergentArrivals: Math.round(avg('emergentArrivals')),
      totalPrizeScore: Math.round(avg('totalPrizeScore'))
    });
  }

  const results = {
    avgServedPatients: parseFloat((dailyResults.reduce((s, r) => s + r.servedPatients, 0) / planningHorizonDays).toFixed(1)),
    avgPostponedPatients: parseFloat((dailyResults.reduce((s, r) => s + r.postponedPatients, 0) / planningHorizonDays).toFixed(1)),
    avgOvertimeHours: parseFloat((dailyResults.reduce((s, r) => s + r.overtimeHours, 0) / planningHorizonDays).toFixed(2)),
    avgWaitingTimeHours: parseFloat((dailyResults.reduce((s, r) => s + r.avgWaitingTime, 0) / planningHorizonDays).toFixed(2)),
    totalEmergentArrivals: dailyResults.reduce((s, r) => s + r.emergentArrivals, 0),
    totalPrizeScore: dailyResults.reduce((s, r) => s + r.totalPrizeScore, 0)
  };

  return { dailyResults, results };
}

exports.index = async (req, res) => {
  try {
    const runs = await SimulationRun.find({ createdBy: req.session.user.id }).sort({ createdAt: -1 });
    res.render('pages/simulation', { title: 'Simulation Runs — HHC Dashboard', runs });
  } catch (err) {
    req.flash('error', 'Could not load simulations.');
    res.redirect('/dashboard');
  }
};

exports.newForm = (req, res) => {
  res.render('pages/simulation-form', { title: 'New Simulation Run' });
};

exports.runSimulation = async (req, res) => {
  try {
    const { name, description, arrivalRate, overtimePenaltyCoeff, planningHorizonDays, totalPatients, replications, approach } = req.body;

    const config = {
      arrivalRate: parseFloat(arrivalRate) || 0.25,
      overtimePenaltyCoeff: parseInt(overtimePenaltyCoeff) || 1000,
      planningHorizonDays: parseInt(planningHorizonDays) || 7,
      totalPatients: parseInt(totalPatients) || 240,
      replications: Math.min(parseInt(replications) || 20, 50),
      approach: approach || 'RA'
    };

    const { dailyResults, results } = runFullSimulation(config);

    const run = await SimulationRun.create({
      name: name || `Run ${new Date().toLocaleDateString()}`,
      description,
      ...config,
      dailyResults,
      results,
      status: 'completed',
      createdBy: req.session.user.id,
      completedAt: new Date()
    });

    req.flash('success', 'Simulation completed successfully!');
    res.redirect('/simulation/' + run._id);
  } catch (err) {
    console.error(err);
    req.flash('error', 'Simulation failed: ' + err.message);
    res.redirect('/simulation/new');
  }
};

exports.show = async (req, res) => {
  try {
    const run = await SimulationRun.findById(req.params.id);
    if (!run) { req.flash('error', 'Run not found.'); return res.redirect('/simulation'); }
    res.render('pages/simulation-detail', { title: run.name, run });
  } catch (err) {
    req.flash('error', 'Could not load simulation.');
    res.redirect('/simulation');
  }
};

exports.delete = async (req, res) => {
  try {
    await SimulationRun.findByIdAndDelete(req.params.id);
    req.flash('success', 'Simulation run deleted.');
    res.redirect('/simulation');
  } catch (err) {
    req.flash('error', 'Deletion failed.');
    res.redirect('/simulation');
  }
};

exports.getChartData = async (req, res) => {
  try {
    const run = await SimulationRun.findById(req.params.id);
    if (!run) return res.status(404).json({ error: 'Not found' });
    res.json(run.dailyResults);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
