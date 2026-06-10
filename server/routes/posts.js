import express from 'express';
import { 
  createPost, getPosts, likePost, commentPost, deletePost 
} from '../controllers/postController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';
import { validatePost } from '../middleware/validationMiddleware.js';

const router = express.Router();

// Public route to view posts
router.get('/', getPosts);

// Protected routes (require user login)
router.post('/', protect, authorizeRoles('student'), upload.single('image'), validatePost, createPost);
router.post('/:id/like', protect, authorizeRoles('student'), likePost);
router.post('/:id/comment', protect, authorizeRoles('student'), commentPost);
router.delete('/:id', protect, deletePost);

export default router;
