import express from 'express';
import { getItems, createItem, deleteItem } from '../controllers/itemController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

router.get('/', getItems);
router.post('/', protect, upload.single('image'), createItem);
router.delete('/:id', protect, deleteItem);

export default router;
