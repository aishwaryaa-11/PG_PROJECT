import Item from '../models/Item.js';

// @desc    Get all marketplace items
// @route   GET /api/items
// @access  Public
export const getItems = async (req, res) => {
  try {
    const { category, search } = req.query;
    const query = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const items = await Item.find(query)
      .populate('seller', 'name email avatarUrl')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    console.error('Get Items Error:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

// @desc    Create a new marketplace item listing
// @route   POST /api/items
// @access  Private
export const createItem = async (req, res) => {
  try {
    const { title, description, price, category, condition } = req.body;

    if (!title || !description || !price || !category || !condition) {
      return res.status(400).json({ success: false, message: 'All listing fields are required' });
    }

    let image = '';
    if (req.file) {
      image = req.file.path.startsWith('http')
        ? req.file.path
        : `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    } else {
      // Fallback placeholder image depending on category
      image = 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400';
    }

    const item = await Item.create({
      title,
      description,
      price: Number(price),
      category,
      condition,
      image,
      seller: req.user._id,
    });

    // Populate seller info for immediate UI update response
    const populatedItem = await Item.findById(item._id).populate('seller', 'name email avatarUrl');

    res.status(201).json({ success: true, data: populatedItem });
  } catch (error) {
    console.error('Create Item Error:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

// @desc    Delete a marketplace item listing
// @route   DELETE /api/items/:id
// @access  Private
export const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item listing not found' });
    }

    // Verify ownership
    if (item.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized. You can only delete your own item listings',
      });
    }

    await item.deleteOne();

    res.json({ success: true, message: 'Item listing deleted successfully' });
  } catch (error) {
    console.error('Delete Item Error:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};
