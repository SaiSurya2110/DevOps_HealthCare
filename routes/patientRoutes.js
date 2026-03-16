const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const { isAuthenticated } = require('../middleware/auth');

router.use(isAuthenticated);

router.get('/', patientController.index);
router.get('/new', patientController.newForm);
router.post('/', patientController.create);
router.get('/:id', patientController.show);
router.get('/:id/edit', patientController.editForm);
router.put('/:id', patientController.update);
router.delete('/:id', patientController.delete);
router.post('/:id/urgent', patientController.markUrgent);
router.post('/seed', patientController.seedPatients);

module.exports = router;
