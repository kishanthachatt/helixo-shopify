import express from 'express';
import { getTimerForWidget, trackImpression } from '../../controllers/widget/widgetController.js';

const router = express.Router();

// Public widget endpoints (no auth required)
router.get('/timer', getTimerForWidget);
router.post('/impression', trackImpression);

export default router;