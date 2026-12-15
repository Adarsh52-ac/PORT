import express from 'express';
import {
  getAdminDashboard,
  getAdminUsers,
  updateUserStatus,
  deleteAdminUser,
  getAdminPortfolios,
  adminCreateTemplate,
  adminUpdateTemplate,
  adminDeleteTemplate,
  getAdminReports,
  updateReportStatus,
  createAnnouncement,
  getAnnouncements,
} from '../controllers/adminController.js';
import { protect, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/announcements', getAnnouncements);

router.use(protect, requireAdmin);

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAdminUsers);
router.put('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteAdminUser);
router.get('/portfolios', getAdminPortfolios);

router.post('/templates', adminCreateTemplate);
router.put('/templates/:id', adminUpdateTemplate);
router.delete('/templates/:id', adminDeleteTemplate);

router.get('/reports', getAdminReports);
router.put('/reports/:id', updateReportStatus);
router.post('/announcements', createAnnouncement);

export default router;
