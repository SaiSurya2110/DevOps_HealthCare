const express = require('express');
const router = express.Router();
const simulationController = require('../controllers/simulationController');
const { isAuthenticated } = require('../middleware/auth');

router.use(isAuthenticated);

router.get('/', simulationController.index);
router.get('/new', simulationController.newForm);
router.post('/run', simulationController.runSimulation);
router.get('/:id', simulationController.show);
router.delete('/:id', simulationController.delete);
router.get('/:id/data', simulationController.getChartData);

module.exports = router;
