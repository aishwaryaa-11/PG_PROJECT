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

    // If logged in user has completed roommate profile, compute real compatibility
    const currentUser = req.user ? await User.findById(req.user._id) : null;
    const hasCurrentUserProfile = currentUser && currentUser.hasRoommateProfile;

    const mappedRoommates = roommates.map(roommate => {
      const roommateObj = roommate.toObject();
      
      // Default matching data
      let compatibilityScore = 75;
      let matchReasons = ['Both are members of StayMate'];
      let matchDimensions = {
        budget: 75,
        diet: 75,
        cleanliness: 75,
        smoking: 75,
        drinking: 75,
        sleep: 75,
        study: 75
      };

      if (hasCurrentUserProfile) {
        let totalScore = 0;
        matchReasons = [];
        
        // 1. Budget Match
        const userBudget = currentUser.budget || 10000;
        const roommateBudget = roommate.budget || 10000;
        const budgetDiff = Math.abs(userBudget - roommateBudget);
        const maxBudgetVal = Math.max(userBudget, roommateBudget, 1);
        const budgetScore = Math.max(0, Math.round(100 - (budgetDiff / maxBudgetVal) * 100));
        totalScore += budgetScore;
        matchDimensions.budget = budgetScore;
        if (budgetScore >= 90) {
          matchReasons.push('Budgets are highly aligned');
        } else if (budgetScore >= 70) {
          matchReasons.push('Budgets are reasonably compatible');
        }

        // 2. Food Preference Match
        let dietScore = 0;
        if (currentUser.foodPreference === 'Any' || roommate.foodPreference === 'Any') {
          dietScore = 100;
        } else if (currentUser.foodPreference === roommate.foodPreference) {
          dietScore = 100;
        } else {
          dietScore = 0;
        }
        totalScore += dietScore;
        matchDimensions.diet = dietScore;
        if (dietScore === 100) {
          if (currentUser.foodPreference === roommate.foodPreference && currentUser.foodPreference !== 'Any') {
            matchReasons.push(`Both prefer ${currentUser.foodPreference} food`);
          } else {
            matchReasons.push('Dietary styles are compatible');
          }
        }

        // 3. Cleanliness Match
        let cleanlinessScore = 0;
        if (currentUser.cleanliness === roommate.cleanliness) {
          cleanlinessScore = 100;
        } else if (
          (currentUser.cleanliness === 'Moderate' && (roommate.cleanliness === 'Clean Freak' || roommate.cleanliness === 'Messy')) ||
          (roommate.cleanliness === 'Moderate' && (currentUser.cleanliness === 'Clean Freak' || currentUser.cleanliness === 'Messy'))
        ) {
          cleanlinessScore = 50;
        } else {
          cleanlinessScore = 0;
        }
        totalScore += cleanlinessScore;
        matchDimensions.cleanliness = cleanlinessScore;
        if (cleanlinessScore === 100) {
          matchReasons.push(`Shared cleanliness standard: ${currentUser.cleanliness}`);
        } else if (cleanlinessScore === 50) {
          matchReasons.push('Cleanliness habits are acceptable');
        }

        // 4. Smoking Match
        let smokingScore = 0;
        if (currentUser.smoking === roommate.smoking) {
          smokingScore = 100;
        } else {
          smokingScore = 0;
        }
        totalScore += smokingScore;
        matchDimensions.smoking = smokingScore;
        if (smokingScore === 100) {
          if (currentUser.smoking === 'Non-Smoker') {
            matchReasons.push('Both are non-smokers');
          } else {
            matchReasons.push('Both are fine with smoking');
          }
        }

        // 5. Drinking Match
        let drinkingScore = 0;
        if (currentUser.drinking === roommate.drinking) {
          drinkingScore = 100;
        } else if (
          (currentUser.drinking === 'Occasional' && (roommate.drinking === 'Non-Drinker' || roommate.drinking === 'Regular')) ||
          (roommate.drinking === 'Occasional' && (currentUser.drinking === 'Non-Drinker' || currentUser.drinking === 'Regular'))
        ) {
          drinkingScore = 60;
        } else {
          drinkingScore = 20;
        }
        totalScore += drinkingScore;
        matchDimensions.drinking = drinkingScore;
        if (drinkingScore === 100) {
          if (currentUser.drinking === 'Non-Drinker') {
            matchReasons.push('Both are non-drinkers');
          } else {
            matchReasons.push(`Shared drinking habit: ${currentUser.drinking}`);
          }
        }

        // 6. Sleep Schedule Match
        const sleepMap = { '9:00 PM': 21, '10:00 PM': 22, '11:00 PM': 23, '12:00 AM': 24, '1:00 AM': 25, '2:00 AM+': 26 };
        const wakeMap = { '5:00 AM': 5, '6:00 AM': 6, '7:00 AM': 7, '8:00 AM': 8, '9:00 AM': 9, '10:00 AM+': 10 };
        
        const uSleep = sleepMap[currentUser.sleepTime] || 23;
        const rSleep = sleepMap[roommate.sleepTime] || 23;
        const uWake = wakeMap[currentUser.wakeTime] || 7;
        const rWake = wakeMap[roommate.wakeTime] || 7;

        const sleepDiff = Math.abs(uSleep - rSleep);
        const wakeDiff = Math.abs(uWake - rWake);
        const totalSleepDiff = sleepDiff + wakeDiff;

        let sleepScore = 10;
        if (totalSleepDiff <= 1) {
          sleepScore = 100;
        } else if (totalSleepDiff <= 2) {
          sleepScore = 70;
        } else if (totalSleepDiff <= 3) {
          sleepScore = 40;
        }
        totalScore += sleepScore;
        matchDimensions.sleep = sleepScore;
        if (sleepScore === 100) {
          matchReasons.push('Sleep schedules are perfectly aligned');
        } else if (sleepScore >= 70) {
          matchReasons.push('Sleep schedules are compatible');
        }

        // 7. Study Habits Match
        let studyScore = currentUser.studyHabits === roommate.studyHabits ? 100 : 40;
        totalScore += studyScore;
        matchDimensions.study = studyScore;
        if (studyScore === 100) {
          matchReasons.push(`Shared study vibe: ${currentUser.studyHabits}`);
        }

        compatibilityScore = Math.round(totalScore / 7);

        if (matchReasons.length === 0) {
          matchReasons.push('Compatible overall lifestyle matches');
        }
      }

      return {
        ...roommateObj,
        compatibilityScore,
        matchReasons,
        matchDimensions
      };
    });

    // Sort by compatibility score in descending order
    mappedRoommates.sort((a, b) => b.compatibilityScore - a.compatibilityScore);

    res.json({ success: true, count: mappedRoommates.length, data: mappedRoommates });
  } catch (error) {
    console.error('Get Roommates Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
