import mongoose from 'mongoose';

const templateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Template name is required'],
      trim: true,
      unique: true,
    },
    description: {
      type: String,
      required: [true, 'Template description is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Template category is required'],
      enum: [
        'Modern Developer',
        'Professional Employee',
        'Creative Designer',
        'Student and Fresher',
        'Corporate Executive',
        'Freelancer',
        'Minimal Portfolio',
        'Dark Developer Portfolio',
      ],
    },
    previewImage: {
      type: String,
      default: '',
    },
    componentKey: {
      type: String,
      required: [true, 'Component key is required'],
      unique: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isPremium: {
      type: Boolean,
      default: false,
    },
    accentPreview: {
      type: String,
      default: '#5b21b6',
    },
    usageCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

templateSchema.index({ category: 1, isActive: 1 });

const Template = mongoose.model('Template', templateSchema);
export default Template;
