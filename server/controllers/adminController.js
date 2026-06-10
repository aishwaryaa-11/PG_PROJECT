import User from '../models/User.js';
import PG from '../models/PG.js';
import Item from '../models/Item.js';
import ActivityLog from '../models/ActivityLog.js';
import Post from '../models/Post.js';
import Enquiry from '../models/Enquiry.js';
import { logActivity } from '../utils/activityLogger.js';

// @desc    Get system-wide analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
export const getSystemAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const studentCount = await User.countDocuments({ role: 'student' });
    const ownerCount = await User.countDocuments({ role: 'owner' });
    const adminCount = await User.countDocuments({ role: 'admin' });

    const totalPGs = await PG.countDocuments();
    const verifiedPGs = await PG.countDocuments({ isVerified: true });
    
    const totalItems = await Item.countDocuments();
    const totalPosts = await Post.countDocuments();
    const totalEnquiries = await Enquiry.countDocuments();

    // Category distribution for Marketplace
    const categoriesData = await Item.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Role distribution data
    const roleStats = [
      { name: 'Students', value: studentCount },
      { name: 'PG Owners', value: ownerCount },
      { name: 'Admins', value: adminCount }
    ];

    res.json({
      success: true,
      data: {
        summary: {
          totalUsers,
          studentCount,
          ownerCount,
          adminCount,
          totalPGs,
          verifiedPGs,
          totalItems,
          totalPosts,
          totalEnquiries
        },
        charts: {
          categories: categoriesData.map(c => ({ name: c._id, value: c.count })),
          roles: roleStats
        }
      }
    });
  } catch (error) {
    console.error('Admin Analytics Error:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

// @desc    Get system-wide activity logs
// @route   GET /api/admin/logs
// @access  Private/Admin
export const getActivityLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.find()
      .populate('user', 'name email role')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    console.error('Admin Logs Error:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

// @desc    Get all users list
// @route   GET /api/admin/users
// @access  Private/Admin
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    console.error('Admin Get Users Error:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

// @desc    Delete a user and cleanup their listings/posts
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own admin account' });
    }

    // Cleanup PG stays if owner
    if (user.role === 'owner') {
      await PG.deleteMany({ ownerId: user._id });
      await Enquiry.deleteMany({ ownerId: user._id });
    }

    // Cleanup items & posts
    await Item.deleteMany({ seller: user._id });
    await Post.deleteMany({ 'author._id': user._id });
    await Enquiry.deleteMany({ studentId: user._id });

    const userName = user.name;
    const userRole = user.role;

    await user.deleteOne();

    await logActivity(
      req.user._id,
      'ADMIN_DELETE_USER',
      `Deleted user account: ${userName} (Role: ${userRole})`,
      req
    );

    res.json({ success: true, message: 'User account and associated records deleted' });
  } catch (error) {
    console.error('Admin Delete User Error:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

// @desc    Toggle verification status of a PG stay listing
// @route   PUT /api/admin/pgs/:id/verify
// @access  Private/Admin
export const toggleVerifyPG = async (req, res) => {
  try {
    const pg = await PG.findById(req.params.id);

    if (!pg) {
      return res.status(404).json({ success: false, message: 'PG Listing not found' });
    }

    pg.isVerified = !pg.isVerified;
    await pg.save();

    await logActivity(
      req.user._id,
      'ADMIN_VERIFY_PG',
      `Toggled verification of PG stay "${pg.name}" to: ${pg.isVerified}`,
      req
    );

    res.json({ success: true, data: pg });
  } catch (error) {
    console.error('Admin Verify PG Error:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};
