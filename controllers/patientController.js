const Patient = require('../models/Patient');

exports.index = async (req, res) => {
  try {
    const { type, status, sort } = req.query;
    let query = {};
    if (type) query.patientType = type;
    if (status) query.status = status;
    let sortOpt = { priorityScore: -1 };
    if (sort === 'dynamic') sortOpt = { dynamicPriority: -1 };
    if (sort === 'date') sortOpt = { createdAt: -1 };

    const patients = await Patient.find(query).sort(sortOpt);
    const stats = {
      total: await Patient.countDocuments(),
      urgent: await Patient.countDocuments({ patientType: 'Type-1' }),
      postponed: await Patient.countDocuments({ status: 'Postponed' }),
      waiting: await Patient.countDocuments({ status: 'Waiting' })
    };
    res.render('pages/patients', { title: 'Patients — HHC Dashboard', patients, stats, query: req.query });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Could not load patients.');
    res.redirect('/dashboard');
  }
};

exports.newForm = (req, res) => {
  res.render('pages/patient-form', { title: 'Add Patient', patient: null, action: '/patients', method: 'POST' });
};

exports.create = async (req, res) => {
  try {
    const { patientId, name, address, lat, lng, priorityScore, patientType, serviceTime, condition, windowStart, windowEnd, notes } = req.body;
    await Patient.create({
      patientId, name, address,
      location: { lat: parseFloat(lat) || 41.0, lng: parseFloat(lng) || 28.9 },
      priorityScore: parseInt(priorityScore),
      patientType, serviceTime: parseInt(serviceTime) || 25,
      condition, notes,
      timeWindow: { start: windowStart || '09:00', end: windowEnd || '17:00' }
    });
    req.flash('success', 'Patient added successfully.');
    res.redirect('/patients');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to add patient: ' + err.message);
    res.redirect('/patients/new');
  }
};

exports.show = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) { req.flash('error', 'Patient not found.'); return res.redirect('/patients'); }
    res.render('pages/patient-detail', { title: patient.name, patient });
  } catch (err) {
    req.flash('error', 'Patient not found.');
    res.redirect('/patients');
  }
};

exports.editForm = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) { req.flash('error', 'Patient not found.'); return res.redirect('/patients'); }
    res.render('pages/patient-form', { title: 'Edit Patient', patient, action: `/patients/${patient._id}?_method=PUT`, method: 'POST' });
  } catch (err) {
    res.redirect('/patients');
  }
};

exports.update = async (req, res) => {
  try {
    const { name, address, lat, lng, priorityScore, patientType, serviceTime, condition, windowStart, windowEnd, notes, status, elapsedDays } = req.body;
    await Patient.findByIdAndUpdate(req.params.id, {
      name, address,
      location: { lat: parseFloat(lat), lng: parseFloat(lng) },
      priorityScore: parseInt(priorityScore),
      patientType, serviceTime: parseInt(serviceTime),
      condition, notes, status,
      elapsedDays: parseInt(elapsedDays) || 0,
      timeWindow: { start: windowStart, end: windowEnd }
    }, { new: true, runValidators: true });
    req.flash('success', 'Patient updated.');
    res.redirect('/patients/' + req.params.id);
  } catch (err) {
    req.flash('error', 'Update failed: ' + err.message);
    res.redirect('/patients');
  }
};

exports.delete = async (req, res) => {
  try {
    await Patient.findByIdAndDelete(req.params.id);
    req.flash('success', 'Patient removed.');
    res.redirect('/patients');
  } catch (err) {
    req.flash('error', 'Deletion failed.');
    res.redirect('/patients');
  }
};

exports.markUrgent = async (req, res) => {
  try {
    await Patient.findByIdAndUpdate(req.params.id, { patientType: 'Type-1', status: 'Urgent' });
    req.flash('success', 'Patient marked as urgent (Type-1).');
    res.redirect('/patients/' + req.params.id);
  } catch (err) {
    req.flash('error', 'Failed to update patient.');
    res.redirect('/patients');
  }
};

// Seed 20 sample patients for Istanbul / Kağıthane district
exports.seedPatients = async (req, res) => {
  try {
    const count = await Patient.countDocuments();
    if (count > 0) {
      req.flash('error', 'Patients already exist. Clear first.');
      return res.redirect('/patients');
    }
    const names = ['Ayşe Kaya','Mehmet Yılmaz','Fatma Demir','Ali Çelik','Zeynep Arslan',
      'Hüseyin Şahin','Hatice Öztürk','Mustafa Yıldız','Emine Koç','İbrahim Aydın',
      'Elif Erdoğan','Ahmet Güneş','Meryem Doğan','Hasan Çakır','Gülay Yalçın',
      'Osman Polat','Aysel Kılıç','Recep Özdemir','Sevim Aslan','Kadir Şimşek'];
    const conditions = ['Critical','Serious','Moderate','Stable','Recovering'];
    const seed = names.map((name, i) => ({
      patientId: `P${String(i+1).padStart(3,'0')}`,
      name,
      address: `Kağıthane District, Istanbul`,
      location: { lat: 41.07 + (Math.random() - 0.5) * 0.05, lng: 28.97 + (Math.random() - 0.5) * 0.05 },
      priorityScore: Math.floor(Math.random() * 5) + 1,
      patientType: i < 4 ? 'Type-1' : 'Type-2',
      serviceTime: 20 + Math.floor(Math.random() * 11),
      condition: conditions[Math.floor(Math.random() * conditions.length)],
      status: i < 4 ? 'Urgent' : 'Waiting',
      elapsedDays: Math.floor(Math.random() * 5)
    }));
    await Patient.insertMany(seed);
    req.flash('success', '20 sample patients seeded successfully.');
    res.redirect('/patients');
  } catch (err) {
    req.flash('error', 'Seeding failed: ' + err.message);
    res.redirect('/patients');
  }
};
