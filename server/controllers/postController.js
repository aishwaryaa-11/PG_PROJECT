import Post from '../models/Post.js';

// @desc    Create a new community post
// @route   POST /api/posts
// @access  Private
export const createPost = async (req, res) => {
  try {
    const { title, content, category } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }

    // Process uploaded file if present
    let image = '';
    if (req.file) {
      image = req.file.path.startsWith('http') 
        ? req.file.path 
        : `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    const newPost = await Post.create({
      title,
      content,
      category: category || 'General',
      image,
      author: req.user._id,
      likes: [],
      comments: [],
    });

    // Populate author details before sending back
    const populatedPost = await Post.findById(newPost._id)
      .populate('author', 'name avatarUrl college role');

    res.status(201).json({ success: true, data: populatedPost });
  } catch (error) {
    console.error('Create Post Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all community posts with optional category and search filters
// @route   GET /api/posts
// @access  Private/Public
export const getPosts = async (req, res) => {
  try {
    const { category, search } = req.query;

    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    const posts = await Post.find(filter)
      .populate('author', 'name avatarUrl college role')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: posts.length, data: posts });
  } catch (error) {
    console.error('Get Posts Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle like on a community post
// @route   POST /api/posts/:id/like
// @access  Private
export const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const userId = req.user._id;
    const index = post.likes.indexOf(userId);

    let isLiked = false;
    if (index === -1) {
      post.likes.push(userId);
      isLiked = true;
    } else {
      post.likes.splice(index, 1);
    }

    await post.save();

    res.json({
      success: true,
      isLiked,
      likesCount: post.likes.length,
      likes: post.likes,
    });
  } catch (error) {
    console.error('Like Post Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add a comment to a community post
// @route   POST /api/posts/:id/comment
// @access  Private
export const commentPost = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Comment content is required' });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const newComment = {
      author: req.user._id,
      authorName: req.user.name,
      authorAvatar: req.user.avatarUrl,
      content,
      createdAt: new Date(),
    };

    post.comments.push(newComment);
    await post.save();

    res.status(201).json({ success: true, data: post.comments });
  } catch (error) {
    console.error('Comment Post Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a community post
// @route   DELETE /api/posts/:id
// @access  Private
export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    // Verify ownership
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this post' });
    }

    await Post.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete Post Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
