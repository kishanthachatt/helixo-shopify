const express = require('express');
const router = express.Router();
const widgetController = require('../../controllers/widget/widgetController');

// Public widget endpoints (no auth required)
router.get('/timer', widgetController.getTimerForWidget);
router.post('/impression', widgetController.trackImpression);

module.exports = router;