import mongoose from 'mongoose';
import Enquiry from '../models/Enquiry.js';
import PG from '../models/PG.js';

// @desc    Submit a booking enquiry for a PG stay
// @route   POST /api/pgs/:id/enquire
// @access  Private (Student)
export const createEnquiry = async (req, res) => {
  try {
    const { message } = req.body;
    const pgId = req.params.id;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message content is required' });
    }

    const pg = await PG.findById(pgId);
    if (!pg) {
      return res.status(404).json({ success: false, message: 'PG stay not found' });
    }

    // Ensure student cannot enquire their own PG if they are somehow listed as owner
    if (pg.ownerId && pg.ownerId.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot enquire about your own listing' });
    }

    const enquiry = await Enquiry.create({
      pgId,
      studentId: req.user._id,
      ownerId: pg.ownerId || mongoose.Types.ObjectId('60d07f610f43e30015c7e12f'), // Fallback to seed owner ID if not set
      message,
    });

    res.status(201).json({ success: true, data: enquiry });
  } catch (error) {
    console.error('Create Enquiry Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all student enquiries for the logged-in owner's listings
// @route   GET /api/pgs/owner/enquiries
// @access  Private (Owner)
export const getOwnerEnquiries = async (req, res) => {
  try {
    if (req.user.role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Access denied. Only PG owners can view enquiries' });
    }

    const enquiries = await Enquiry.find({ ownerId: req.user._id })
      .populate('studentId', 'name email college course year avatarUrl')
      .populate('pgId', 'name location city rent')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: enquiries.length, data: enquiries });
  } catch (error) {
    console.error('Get Owner Enquiries Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
