import express from 'express';
import { 
  createPost, getPosts, likePost, commentPost, deletePost 
} from '../controllers/postController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';

const router = express.Router();

// Public route to view posts
router.get('/', getPosts);

// Protected routes (require user login)
router.post('/', protect, upload.single('image'), createPost);
router.post('/:id/like', protect, likePost);
router.post('/:id/comment', protect, commentPost);
router.delete('/:id', protect, deletePost);

export default router;
