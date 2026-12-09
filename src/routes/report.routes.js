const { Router } = require('express');
const controller = require('../controllers/report.controller');

const router = Router();

router.get('/completed', controller.getCompleted);
router.get('/pending', controller.getPending);
router.get('/summary', controller.getSummary);

module.exports = router;
