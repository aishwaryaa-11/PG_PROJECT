import PG from '../models/PG.js';
import User from '../models/User.js';

// Helper to calculate the safety score based on validation inputs
const calculateSafetyScore = (pg) => {
  let score = 70; // Base safety score
  if (pg.isVerified) score += 20;
  
  // Rating checks
  if (pg.rating >= 4.5) score += 10;
  else if (pg.rating >= 4.0) score += 5;
  
  // Reports decrement
  const reportsCount = pg.reportsCount || 0;
  score -= (reportsCount * 12);
  
  return Math.max(30, Math.min(100, score));
};

// @desc    Get all PGs (with optional search and filters)
// @route   GET /api/pgs
// @access  Public
export const getPGs = async (req, res) => {
  try {
    const { search, maxRent, gender, ac, wifi, food } = req.query;

    const query = {};

    // Search query matching Name or Location
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
      ];
    }

    // Rent filter
    if (maxRent) {
      query.rent = { $lte: Number(maxRent) };
    }

    // Gender filter
    if (gender && gender !== 'All') {
      query.gender = gender;
    }

    // Facilities filters
    if (ac === 'true') {
      query['facilities.ac'] = true;
    }
    if (wifi === 'true') {
      query['facilities.wifi'] = true;
    }
    if (food === 'true') {
      query['facilities.food'] = true;
    }

    const pgs = await PG.find(query);
    res.json({ success: true, count: pgs.length, data: pgs });
  } catch (error) {
    console.error('Get PGs Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single PG by ID
// @route   GET /api/pgs/:id
// @access  Public
export const getPGById = async (req, res) => {
  try {
    // Increment viewsCount by 1 upon fetching details
    const pg = await PG.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewsCount: 1 } },
      { new: true }
    );
    if (!pg) {
      return res.status(404).json({ success: false, message: 'PG stay not found' });
    }
    res.json({ success: true, data: pg });
  } catch (error) {
    console.error('Get PG By ID Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle save status of a PG listing
// @route   POST /api/pgs/:id/save
// @access  Private
export const toggleSavePG = async (req, res) => {
  try {
    const pgId = req.params.id;
    const pg = await PG.findById(pgId);
    if (!pg) {
      return res.status(404).json({ success: false, message: 'PG stay not found' });
    }

    const user = await User.findById(req.user._id);
    const index = user.savedPGs.indexOf(pgId);

    let isSaved = false;
    let savesIncrement = -1;
    if (index === -1) {
      user.savedPGs.push(pgId);
      isSaved = true;
      savesIncrement = 1;
    } else {
      user.savedPGs.splice(index, 1);
    }

    await user.save();
    
    // Update savesCount in PG stay
    pg.savesCount = Math.max(0, (pg.savesCount || 0) + savesIncrement);
    await pg.save();

    res.json({
      success: true,
      isSaved,
      savedPGsCount: user.savedPGs.length,
      data: user.savedPGs,
    });
  } catch (error) {
    console.error('Toggle Save PG Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all bookmarked PGs details for the logged-in user
// @route   GET /api/pgs/saved
// @access  Private
export const getSavedPGs = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('savedPGs');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, count: user.savedPGs.length, data: user.savedPGs });
  } catch (error) {
    console.error('Get Saved PGs Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new PG listing
// @route   POST /api/pgs
// @access  Private (Owner)
export const createPG = async (req, res) => {
  try {
    if (req.user.role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Access denied. Only PG owners can create listings' });
    }

    const {
      name, location, city, rent, gender, sharing, description, deposit, noticePeriod,
      rules, wifi, ac, food, cctv, laundry, powerBackup, gym, cleaning
    } = req.body;

    if (!name || !location || !city || !rent || !gender || !sharing || !description || !deposit || !noticePeriod) {
      return res.status(400).json({ success: false, message: 'All listing fields are required' });
    }

    // Process photo uploads
    let photos = [];
    if (req.files && req.files.length > 0) {
      photos = req.files.map(f => f.path.startsWith('http') ? f.path : `${req.protocol}://${req.get('host')}/uploads/${f.filename}`);
    } else {
      // Default fallback PG images
      photos = [
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=800'
      ];
    }

    const pgRules = Array.isArray(rules) 
      ? rules 
      : typeof rules === 'string' && rules.trim() 
      ? rules.split(',').map(r => r.trim()) 
      : ['Gate closes at 11:30 PM'];

    const newPG = await PG.create({
      name,
      location,
      city,
      rent: Number(rent),
      gender,
      sharing,
      description,
      deposit: Number(deposit),
      noticePeriod,
      photos,
      rules: pgRules,
      facilities: {
        ac: ac === 'true' || ac === true,
        wifi: wifi === 'true' || wifi === true,
        food: food === 'true' || food === true,
        cctv: cctv === 'true' || cctv === true,
        laundry: laundry === 'true' || laundry === true,
        powerBackup: powerBackup === 'true' || powerBackup === true,
        gym: gym === 'true' || gym === true,
        cleaning: cleaning === 'true' || cleaning === true,
      },
      ownerId: req.user._id,
      owner: {
        name: req.user.name,
        phone: req.user.phone || '+91 99999 88888',
        email: req.user.email,
      },
      isVerified: false,
      safetyScore: 70, // Base default score for new listings
    });

    res.status(201).json({ success: true, data: newPG });
  } catch (error) {
    console.error('Create PG Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a PG listing
// @route   PUT /api/pgs/:id
// @access  Private (Owner)
export const updatePG = async (req, res) => {
  try {
    const pg = await PG.findById(req.params.id);

    if (!pg) {
      return res.status(404).json({ success: false, message: 'PG stay not found' });
    }

    // Verify ownership
    if (!pg.ownerId || pg.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this listing' });
    }

    const {
      name, location, city, rent, gender, sharing, description, deposit, noticePeriod,
      rules, wifi, ac, food, cctv, laundry, powerBackup, gym, cleaning, isVerified
    } = req.body;

    // Update basic fields
    pg.name = name || pg.name;
    pg.location = location || pg.location;
    pg.city = city || pg.city;
    pg.rent = rent !== undefined ? Number(rent) : pg.rent;
    pg.gender = gender || pg.gender;
    pg.sharing = sharing || pg.sharing;
    pg.description = description || pg.description;
    pg.deposit = deposit !== undefined ? Number(deposit) : pg.deposit;
    pg.noticePeriod = noticePeriod || pg.noticePeriod;
    
    if (isVerified !== undefined) {
      pg.isVerified = isVerified === 'true' || isVerified === true;
    }

    if (rules !== undefined) {
      pg.rules = Array.isArray(rules) 
        ? rules 
        : typeof rules === 'string' && rules.trim() 
        ? rules.split(',').map(r => r.trim()) 
        : pg.rules;
    }

    // Update facilities
    pg.facilities = {
      ac: ac !== undefined ? (ac === 'true' || ac === true) : pg.facilities.ac,
      wifi: wifi !== undefined ? (wifi === 'true' || wifi === true) : pg.facilities.wifi,
      food: food !== undefined ? (food === 'true' || food === true) : pg.facilities.food,
      cctv: cctv !== undefined ? (cctv === 'true' || cctv === true) : pg.facilities.cctv,
      laundry: laundry !== undefined ? (laundry === 'true' || laundry === true) : pg.facilities.laundry,
      powerBackup: powerBackup !== undefined ? (powerBackup === 'true' || powerBackup === true) : pg.facilities.powerBackup,
      gym: gym !== undefined ? (gym === 'true' || gym === true) : pg.facilities.gym,
      cleaning: cleaning !== undefined ? (cleaning === 'true' || cleaning === true) : pg.facilities.cleaning,
    };

    // Update photos if new ones are uploaded
    if (req.files && req.files.length > 0) {
      const newPhotos = req.files.map(f => f.path.startsWith('http') ? f.path : `${req.protocol}://${req.get('host')}/uploads/${f.filename}`);
      pg.photos = [...pg.photos, ...newPhotos];
    }

    // Recalculate safetyScore
    pg.safetyScore = calculateSafetyScore(pg);

    const updatedPG = await pg.save();
    res.json({ success: true, data: updatedPG });
  } catch (error) {
    console.error('Update PG Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a PG listing
// @route   DELETE /api/pgs/:id
// @access  Private (Owner)
export const deletePG = async (req, res) => {
  try {
    const pg = await PG.findById(req.params.id);

    if (!pg) {
      return res.status(404).json({ success: false, message: 'PG stay not found' });
    }

    // Verify ownership
    if (!pg.ownerId || pg.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this listing' });
    }

    await PG.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'PG listing deleted successfully' });
  } catch (error) {
    console.error('Delete PG Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Report a PG stay listing
// @route   POST /api/pgs/:id/report
// @access  Private (Student)
export const reportPG = async (req, res) => {
  try {
    const pg = await PG.findById(req.params.id);
    if (!pg) {
      return res.status(404).json({ success: false, message: 'PG stay not found' });
    }

    // Increment reportsCount and recalculate safetyScore
    pg.reportsCount = (pg.reportsCount || 0) + 1;
    pg.safetyScore = calculateSafetyScore(pg);

    await pg.save();

    res.json({
      success: true,
      message: 'PG stay has been reported successfully.',
      reportsCount: pg.reportsCount,
      safetyScore: pg.safetyScore
    });
  } catch (error) {
    console.error('Report PG Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dashboard analytics for the logged-in owner's listings
// @route   GET /api/pgs/owner/analytics
// @access  Private (Owner)
export const getOwnerAnalytics = async (req, res) => {
  try {
    if (req.user.role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Access denied. Only PG owners can view analytics' });
    }

    // Fetch listings owned by current user
    const listings = await PG.find({ ownerId: req.user._id });

    // Sum overall statistics
    const totalViews = listings.reduce((acc, pg) => acc + (pg.viewsCount || 0), 0);
    const totalSaves = listings.reduce((acc, pg) => acc + (pg.savesCount || 0), 0);
    const verifiedCount = listings.filter(pg => pg.isVerified).length;

    // Sorting listings for comparison charts
    const mostViewed = [...listings]
      .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
      .slice(0, 5)
      .map(pg => ({ name: pg.name, value: pg.viewsCount || 0 }));

    const mostSaved = [...listings]
      .sort((a, b) => (b.savesCount || 0) - (a.savesCount || 0))
      .slice(0, 5)
      .map(pg => ({ name: pg.name, value: pg.savesCount || 0 }));

    const topRated = [...listings]
      .sort((a, b) => (b.rating || 0) - (a.rating || 0))
      .slice(0, 5)
      .map(pg => ({ name: pg.name, rating: pg.rating || 0, safetyScore: pg.safetyScore || 85 }));

    res.json({
      success: true,
      data: {
        summary: {
          totalListings: listings.length,
          totalViews,
          totalSaves,
          verifiedCount
        },
        charts: {
          mostViewed,
          mostSaved,
          topRated
        }
      }
    });
  } catch (error) {
    console.error('Get Owner Analytics Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export default { getPGs, getPGById, toggleSavePG, getSavedPGs, createPG, updatePG, deletePG, reportPG, getOwnerAnalytics };
