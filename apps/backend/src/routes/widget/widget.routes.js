import express from 'express';
import { getTimerForWidget, trackImpression } from '../../controllers/widget/widgetController.js';

const router = express.Router();

router.get('/timer', getTimerForWidget);
router.post('/impression', trackImpression);

export default router;
