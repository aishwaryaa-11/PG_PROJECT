import express from 'express';
import {
  getPGs, getPGById, toggleSavePG, getSavedPGs,
  createPG, updatePG, deletePG, reportPG, getOwnerAnalytics
} from '../controllers/pgController.js';
import { createEnquiry, getOwnerEnquiries } from '../controllers/enquiryController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

// Specific routes first
router.get('/', getPGs);
router.get('/saved', protect, getSavedPGs);
router.get('/owner/analytics', protect, getOwnerAnalytics);
router.get('/owner/enquiries', protect, getOwnerEnquiries);

// Parameterized / dynamic routes
router.get('/:id', getPGById);
router.post('/:id/save', protect, toggleSavePG);
router.post('/:id/report', protect, reportPG);

// Student only protected routes
router.post('/:id/enquire', protect, createEnquiry);

// Owner only protected routes
router.post('/', protect, upload.array('photos', 5), createPG);
router.put('/:id', protect, upload.array('photos', 5), updatePG);
router.delete('/:id', protect, deletePG);

export default router;
