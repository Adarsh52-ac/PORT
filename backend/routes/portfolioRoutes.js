import express from 'express';
import {
  createPortfolio,
  getMyPortfolios,
  getPortfolioById,
  updatePortfolio,
  deletePortfolio,
  duplicatePortfolio,
  publishPortfolio,
  unpublishPortfolio,
  checkSlugAvailability,
  downloadPortfolioPDF,
} from '../controllers/portfolioController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', createPortfolio);
router.get('/my', getMyPortfolios);
router.get('/check-slug/:slug', checkSlugAvailability);
router.get('/:id', getPortfolioById);
router.put('/:id', updatePortfolio);
router.delete('/:id', deletePortfolio);
router.post('/:id/duplicate', duplicatePortfolio);
router.put('/:id/publish', publishPortfolio);
router.put('/:id/unpublish', unpublishPortfolio);
router.get('/:id/pdf', downloadPortfolioPDF);

export default router;
