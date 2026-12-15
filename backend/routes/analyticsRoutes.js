import express from 'express';
import { recordView, getPortfolioAnalytics } from '../controllers/analyticsController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/:portfolioId/view', recordView);
router.get('/:portfolioId', protect, getPortfolioAnalytics);

export default router;
