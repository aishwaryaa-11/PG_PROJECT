import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { logActivity } from '../utils/activityLogger.js';

// Helper to generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'staymate_production_jwt_secret_hash_2026', {
    expiresIn: '24h',
  });
};

// Helper to get local server origin
const getLocalServerOrigin = (req) => {
  const host = req.get('host');
  const protocol = req.protocol;
  return `${protocol}://${host}`;
};

// @desc    Register a new student user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, college, course, year, adminPasscode } = req.body;

    const selectedRole = role || 'student';

    if (selectedRole === 'admin' && adminPasscode !== 'staymate_super_admin_passcode_2026') {
      return res.status(401).json({ success: false, message: 'Unauthorized: Invalid Admin passcode' });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    // Process avatar URL
    let avatarUrl = '';
    if (req.file) {
      // If uploaded to Cloudinary, path is the remote URL. If local disk storage, it's relative
      avatarUrl = req.file.path.startsWith('http')
        ? req.file.path
        : `${getLocalServerOrigin(req)}/uploads/${req.file.filename}`;
    } else {
      // Fallback to UI-avatars
      const randomColor = ['EF4444', '3B82F6', '10B981', 'F59E0B', '8B5CF6', 'EC4899'][Math.floor(Math.random() * 6)];
      avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${randomColor}&color=fff&size=200`;
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: selectedRole,
      college: selectedRole === 'student' ? college : undefined,
      course: selectedRole === 'student' ? course : undefined,
      year: selectedRole === 'student' ? year : undefined,
      avatarUrl,
    });

    if (user) {
      await logActivity(
        user._id,
        'USER_REGISTER',
        `User registered successfully: ${user.name} (Role: ${user.role})`,
        req
      );

      res.status(201).json({
        success: true,
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          college: user.college,
          course: user.course,
          year: user.year,
          avatarUrl: user.avatarUrl,
          savedPGs: user.savedPGs,
          token: generateToken(user._id),
        },
      });
    } else {
      res.status(400).json({ success: false, message: 'Invalid user registration data' });
    }
  } catch (error) {
    console.error('Register User Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    // Find user by email
    const user = await User.findOne({ email });

    if (user && (await user.comparePassword(password))) {
      await logActivity(
        user._id,
        'USER_LOGIN',
        `User logged in successfully: ${user.name} (Role: ${user.role})`,
        req
      );

      res.json({
        success: true,
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          college: user.college,
          course: user.course,
          year: user.year,
          avatarUrl: user.avatarUrl,
          savedPGs: user.savedPGs,
          token: generateToken(user._id),
        },
      });
    } else {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login User Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user profile details
// @route   GET /api/auth/me
// @access  Private
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json({ success: true, data: user });
    } else {
      res.status(404).json({ success: false, message: 'User not found' });
    }
  } catch (error) {
    console.error('Get User Profile Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile details
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.college = req.body.college || user.college;
      user.course = req.body.course || user.course;
      user.year = req.body.year || user.year;

      if (req.file) {
        user.avatarUrl = req.file.path.startsWith('http')
          ? req.file.path
          : `${getLocalServerOrigin(req)}/uploads/${req.file.filename}`;
      } else if (req.body.name && user.avatarUrl.includes('ui-avatars.com')) {
        // Update ui-avatar name if name changed and avatar was default
        const randomColor = ['EF4444', '3B82F6', '10B981', 'F59E0B', '8B5CF6', 'EC4899'][Math.floor(Math.random() * 6)];
        user.avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=${randomColor}&color=fff&size=200`;
      }

      const updatedUser = await user.save();

      await logActivity(
        updatedUser._id,
        'USER_PROFILE_UPDATE',
        `User updated profile details`,
        req
      );

      res.json({
        success: true,
        data: {
          _id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          college: updatedUser.college,
          course: updatedUser.course,
          year: updatedUser.year,
          avatarUrl: updatedUser.avatarUrl,
          savedPGs: updatedUser.savedPGs,
          token: generateToken(updatedUser._id),
        },
      });
    } else {
      res.status(404).json({ success: false, message: 'User not found' });
    }
  } catch (error) {
    console.error('Update User Profile Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
