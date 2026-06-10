import express from 'express';
import { getChatHistory, getConversations } from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // Require JWT authentication for all chat endpoints

router.get('/conversations', getConversations);
router.get('/history/:userId', getChatHistory);

export default router;
