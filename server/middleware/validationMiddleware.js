// Custom request-level validation middleware

export const validateRegister = (req, res, next) => {
  const { name, email, password, role, college, course, year, adminPasscode } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, message: 'Name is required' });
  }

  if (!email || !email.trim()) {
    return res.status(400).json({ success: false, message: 'Email is required' });
  }

  const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
  }

  if (role && !['student', 'owner', 'admin'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Invalid role selection' });
  }

  if (role === 'student') {
    if (!college || !college.trim()) {
      return res.status(400).json({ success: false, message: 'College is required for student role' });
    }
    if (!course || !course.trim()) {
      return res.status(400).json({ success: false, message: 'Course is required for student role' });
    }
    if (!year || !year.trim()) {
      return res.status(400).json({ success: false, message: 'Academic Year is required for student role' });
    }
  }

  if (role === 'admin') {
    if (adminPasscode !== 'staymate_super_admin_passcode_2026') {
      return res.status(401).json({ success: false, message: 'Unauthorized: Invalid Admin passcode' });
    }
  }

  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !email.trim()) {
    return res.status(400).json({ success: false, message: 'Email is required' });
  }

  if (!password) {
    return res.status(400).json({ success: false, message: 'Password is required' });
  }

  next();
};

export const validatePG = (req, res, next) => {
  const { name, location, city, rent, deposit, noticePeriod, gender, sharing } = req.body;

  if (!name || !name.trim()) return res.status(400).json({ success: false, message: 'PG name is required' });
  if (!location || !location.trim()) return res.status(400).json({ success: false, message: 'PG location is required' });
  if (!city || !city.trim()) return res.status(400).json({ success: false, message: 'PG city is required' });
  
  if (rent === undefined || Number(rent) <= 0) {
    return res.status(400).json({ success: false, message: 'Rent must be a positive number' });
  }
  
  if (deposit === undefined || Number(deposit) < 0) {
    return res.status(400).json({ success: false, message: 'Deposit must be a positive number' });
  }

  if (!gender || !['Boys', 'Girls', 'Unisex'].includes(gender)) {
    return res.status(400).json({ success: false, message: 'Gender must be Boys, Girls, or Unisex' });
  }

  if (!sharing || !sharing.trim()) {
    return res.status(400).json({ success: false, message: 'Sharing type is required' });
  }

  next();
};

export const validateItem = (req, res, next) => {
  const { title, description, price, category, condition } = req.body;

  if (!title || !title.trim()) return res.status(400).json({ success: false, message: 'Item title is required' });
  if (!description || !description.trim()) return res.status(400).json({ success: false, message: 'Item description is required' });
  
  if (price === undefined || Number(price) <= 0) {
    return res.status(400).json({ success: false, message: 'Price must be a positive number' });
  }

  const validCategories = ['Sports / Travel', 'Furniture', 'Books & Notes', 'Electronics', 'Other'];
  if (!category || !validCategories.includes(category)) {
    return res.status(400).json({ success: false, message: 'Invalid category selection' });
  }

  const validConditions = ['New', 'Like New', 'Excellent', 'Good', 'Fair'];
  if (!condition || !validConditions.includes(condition)) {
    return res.status(400).json({ success: false, message: 'Invalid condition selection' });
  }

  next();
};

export const validatePost = (req, res, next) => {
  const { title, content } = req.body;

  if (!title || !title.trim()) return res.status(400).json({ success: false, message: 'Post title is required' });
  if (!content || !content.trim()) return res.status(400).json({ success: false, message: 'Post content is required' });

  next();
};

export const validateEnquiry = (req, res, next) => {
  const { message } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ success: false, message: 'Enquiry message is required' });
  }

  next();
};
