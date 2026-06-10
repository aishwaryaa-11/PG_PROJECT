import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Item title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Item description is required'],
    },
    price: {
      type: Number,
      required: [true, 'Item price is required'],
    },
    category: {
      type: String,
      required: [true, 'Item category is required'],
      enum: ['Sports / Travel', 'Furniture', 'Books & Notes', 'Electronics', 'Other'],
    },
    condition: {
      type: String,
      required: [true, 'Item condition is required'],
      enum: ['New', 'Like New', 'Excellent', 'Good', 'Fair'],
    },
    image: {
      type: String,
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

const Item = mongoose.model('Item', itemSchema);
export default Item;
