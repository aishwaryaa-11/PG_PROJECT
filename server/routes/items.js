import express from 'express';
import { getItems, createItem, deleteItem } from '../controllers/itemController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';
import { validateItem } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.get('/', getItems);
router.post('/', protect, authorizeRoles('student'), upload.single('image'), validateItem, createItem);
router.delete('/:id', protect, deleteItem);

export default router;
