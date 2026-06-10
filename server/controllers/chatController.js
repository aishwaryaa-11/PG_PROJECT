import Message from '../models/Message.js';
import User from '../models/User.js';

// Helper to generate deterministic conversationId between two users
const getConversationId = (id1, id2) => {
  return [id1.toString(), id2.toString()].sort().join('_');
};

// @desc    Get chat history between logged-in user and another user
// @route   GET /api/chat/history/:userId
// @access  Private
export const getChatHistory = async (req, res) => {
  try {
    const myId = req.user._id;
    const peerId = req.params.userId;

    if (!peerId) {
      return res.status(400).json({ success: false, message: 'Peer user ID is required' });
    }

    const conversationId = getConversationId(myId, peerId);

    // Fetch messages sorted by time
    const messages = await Message.find({ conversationId })
      .sort({ createdAt: 1 });

    // Mark incoming messages as read
    await Message.updateMany(
      { conversationId, receiverId: myId, read: false },
      { $set: { read: true } }
    );

    res.json({ success: true, data: messages });
  } catch (error) {
    console.error('Get Chat History Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all conversations list for the logged-in user
// @route   GET /api/chat/conversations
// @access  Private
export const getConversations = async (req, res) => {
  try {
    const myId = req.user._id;

    // Find all messages involving the current user
    const messages = await Message.find({
      $or: [{ senderId: myId }, { receiverId: myId }]
    }).sort({ createdAt: -1 });

    // Map to store latest message per unique peer
    const conversationMap = new Map();

    for (const msg of messages) {
      const peerId = msg.senderId.toString() === myId.toString() 
        ? msg.receiverId.toString() 
        : msg.senderId.toString();

      if (!conversationMap.has(peerId)) {
        conversationMap.set(peerId, msg);
      }
    }

    // Load peer user details and calculate unread counts
    const conversationList = [];

    for (const [peerId, latestMsg] of conversationMap.entries()) {
      const peerUser = await User.findById(peerId).select('name email avatarUrl role');
      
      if (!peerUser) continue;

      // Count unread messages received from this peer
      const unreadCount = await Message.countDocuments({
        senderId: peerId,
        receiverId: myId,
        read: false
      });

      conversationList.push({
        peer: peerUser,
        latestMessage: latestMsg,
        unreadCount
      });
    }

    res.json({ success: true, data: conversationList });
  } catch (error) {
    console.error('Get Conversations Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
