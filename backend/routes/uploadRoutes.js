import express from 'express';
import { uploadMiddleware, uploadImage } from '../controllers/uploadController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/image', protect, uploadMiddleware.single('image'), uploadImage);

export default router;
