import express from 'express';
import { updateRoommateProfile, getRoommates } from '../controllers/roommateController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Ensure all roommate operations require authentication

router.put('/profile', updateRoommateProfile);
router.get('/', getRoommates);

export default router;
