import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters long'],
    },
    role: {
      type: String,
      enum: ['student', 'owner', 'admin'],
      default: 'student',
    },
    college: {
      type: String,
      required: [function() { return this.role === 'student'; }, 'College is required'],
      trim: true,
    },
    course: {
      type: String,
      required: [function() { return this.role === 'student'; }, 'Course is required'],
      trim: true,
    },
    year: {
      type: String,
      required: [function() { return this.role === 'student'; }, 'Year is required'],
      trim: true,
    },
    avatarUrl: {
      type: String,
      default: '',
    },
    // Roommate profile details
    hasRoommateProfile: {
      type: Boolean,
      default: false,
    },
    budget: {
      type: Number,
      default: 10000,
    },
    foodPreference: {
      type: String,
      enum: ['Veg', 'Non-Veg', 'Any'],
      default: 'Any',
    },
    smoking: {
      type: String,
      enum: ['Smoker', 'Non-Smoker'],
      default: 'Non-Smoker',
    },
    drinking: {
      type: String,
      enum: ['Occasional', 'Regular', 'Non-Drinker'],
      default: 'Non-Drinker',
    },
    sleepTime: {
      type: String,
      default: '11:00 PM',
    },
    wakeTime: {
      type: String,
      default: '7:00 AM',
    },
    studyHabits: {
      type: String,
      default: 'Quiet Library',
    },
    cleanliness: {
      type: String,
      enum: ['Clean Freak', 'Moderate', 'Messy'],
      default: 'Moderate',
    },
    bio: {
      type: String,
      default: '',
    },
    savedPGs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PG',
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Encrypt password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
