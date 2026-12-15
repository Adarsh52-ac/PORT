import express from 'express';
import {
  getPublicPortfolio,
  downloadPublicPortfolioPDF,
  submitPublicContact,
  reportPublicPortfolio,
} from '../controllers/portfolioController.js';

const router = express.Router();

router.get('/:slug', getPublicPortfolio);
router.get('/:slug/pdf', downloadPublicPortfolioPDF);
router.post('/:slug/contact', submitPublicContact);
router.post('/:slug/report', reportPublicPortfolio);

export default router;
