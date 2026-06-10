import User from '../models/User.js';

// @desc    Update student roommate profile preferences
// @route   PUT /api/users/roommate-profile
// @access  Private (Student)
export const updateRoommateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const {
      budget, foodPreference, smoking, drinking, sleepTime, wakeTime, studyHabits, cleanliness, bio
    } = req.body;

    user.budget = budget !== undefined ? Number(budget) : user.budget;
    user.foodPreference = foodPreference || user.foodPreference;
    user.smoking = smoking || user.smoking;
    user.drinking = drinking || user.drinking;
    user.sleepTime = sleepTime || user.sleepTime;
    user.wakeTime = wakeTime || user.wakeTime;
    user.studyHabits = studyHabits || user.studyHabits;
    user.cleanliness = cleanliness || user.cleanliness;
    user.bio = bio || user.bio;
    user.hasRoommateProfile = true;

    const updatedUser = await user.save();
    
    // Return user without password
    const safeUser = await User.findById(updatedUser._id).select('-password');
    res.json({ success: true, data: safeUser });
  } catch (error) {
    console.error('Update Roommate Profile Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all roommate student profiles matching filters
// @route   GET /api/users/roommates
// @access  Private/Public (Optional auth to compare compatibility)
export const getRoommates = async (req, res) => {
  try {
    const { search, maxBudget, foodPreference, cleanliness, smoking } = req.query;

    const query = { hasRoommateProfile: true };

    // Exclude logged in user from the listings if authenticated
    if (req.user && req.user._id) {
      query._id = { $ne: req.user._id };
    }

    // Search query matching Name or College
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { college: { $regex: search, $options: 'i' } },
      ];
    }

    // Budget range filter
    if (maxBudget) {
      query.budget = { $lte: Number(maxBudget) };
    }

    // Category filters
    if (foodPreference && foodPreference !== 'Any') {
      query.foodPreference = foodPreference;
    }
    if (cleanliness && cleanliness !== 'Any') {
      query.cleanliness = cleanliness;
    }
    if (smoking && smoking !== 'Any') {
      query.smoking = smoking;
    }

    const roommates = await User.find(query).select('name email college course year avatarUrl budget foodPreference smoking drinking sleepTime wakeTime studyHabits cleanliness bio');
    res.json({ success: true, count: roommates.length, data: roommates });
  } catch (error) {
    console.error('Get Roommates Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
