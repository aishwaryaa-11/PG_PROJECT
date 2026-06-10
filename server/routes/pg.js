import express from 'express';
import {
  getPGs, getPGById, toggleSavePG, getSavedPGs,
  createPG, updatePG, deletePG, reportPG, getOwnerAnalytics
} from '../controllers/pgController.js';
import { createEnquiry, getOwnerEnquiries } from '../controllers/enquiryController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';
import { validatePG, validateEnquiry } from '../middleware/validationMiddleware.js';

const router = express.Router();

// Specific routes first
router.get('/', getPGs);
router.get('/saved', protect, authorizeRoles('student'), getSavedPGs);
router.get('/owner/analytics', protect, authorizeRoles('owner'), getOwnerAnalytics);
router.get('/owner/enquiries', protect, authorizeRoles('owner'), getOwnerEnquiries);

// Parameterized / dynamic routes
router.get('/:id', getPGById);
router.post('/:id/save', protect, authorizeRoles('student'), toggleSavePG);
router.post('/:id/report', protect, authorizeRoles('student'), reportPG);

// Student only protected routes
router.post('/:id/enquire', protect, authorizeRoles('student'), validateEnquiry, createEnquiry);

// Owner only protected routes
router.post('/', protect, authorizeRoles('owner'), upload.array('photos', 5), validatePG, createPG);
router.put('/:id', protect, authorizeRoles('owner'), upload.array('photos', 5), validatePG, updatePG);
router.delete('/:id', protect, authorizeRoles('owner'), deletePG);

export default router;
