import express from 'express';
import {
  generateAboutMe,
  generateProjectDescription,
  generateSummary,
  suggestSkills,
  improveGrammar,
  reviewPortfolio,
} from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/about-generator', generateAboutMe);
router.post('/project-description', generateProjectDescription);
router.post('/summary-generator', generateSummary);
router.post('/skill-suggestions', suggestSkills);
router.post('/grammar-improve', improveGrammar);
router.post('/portfolio-review', reviewPortfolio);

export default router;
