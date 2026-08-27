const express = require('express');
const { getAlerts, acknowledgeAlert } = require('../controllers/alertController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getAlerts);

router.route('/:id/acknowledge')
  .put(acknowledgeAlert);

module.exports = router;
