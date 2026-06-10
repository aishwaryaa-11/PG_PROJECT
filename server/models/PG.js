import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  author: {
    type: String,
    required: true,
  },
  avatar: {
    type: String,
    default: '',
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  date: {
    type: String,
    required: true,
  },
  comment: {
    type: String,
    required: true,
  },
});

const pgSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'PG Name is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'PG Location is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'PG City is required'],
      trim: true,
    },
    rent: {
      type: Number,
      required: [true, 'Monthly Rent is required'],
    },
    gender: {
      type: String,
      required: [true, 'Gender preference is required'],
      enum: ['Boys', 'Girls', 'Unisex'],
    },
    sharing: {
      type: String,
      required: [true, 'Room sharing type is required'],
    },
    rating: {
      type: Number,
      default: 0,
    },
    photos: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
      required: [true, 'PG Description is required'],
    },
    rules: {
      type: [String],
      default: [],
    },
    deposit: {
      type: Number,
      required: [true, 'Refundable deposit amount is required'],
    },
    noticePeriod: {
      type: String,
      required: [true, 'Notice period is required'],
    },
    facilities: {
      ac: { type: Boolean, default: false },
      wifi: { type: Boolean, default: false },
      food: { type: Boolean, default: false },
      cctv: { type: Boolean, default: false },
      laundry: { type: Boolean, default: false },
      powerBackup: { type: Boolean, default: false },
      gym: { type: Boolean, default: false },
      cleaning: { type: Boolean, default: false },
    },
    reviews: [reviewSchema],
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    owner: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      email: { type: String, required: true },
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
    savesCount: {
      type: Number,
      default: 0,
    },
    reportsCount: {
      type: Number,
      default: 0,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    safetyScore: {
      type: Number,
      default: 85,
    },
  },
  {
    timestamps: true,
  }
);

const PG = mongoose.model('PG', pgSchema);
export default PG;
