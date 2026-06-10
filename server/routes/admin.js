import express from 'express';
import { getSystemAnalytics, getActivityLogs, getUsers, deleteUser, toggleVerifyPG } from '../controllers/adminController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Secure all admin routes with authentication and role check
router.use(protect);
router.use(authorizeRoles('admin'));

router.get('/analytics', getSystemAnalytics);
router.get('/logs', getActivityLogs);
router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);
router.put('/pgs/:id/verify', toggleVerifyPG);

export default router;
