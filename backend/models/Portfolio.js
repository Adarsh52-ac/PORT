import mongoose from 'mongoose';

const experienceSchema = new mongoose.Schema(
  {
    jobTitle: { type: String, trim: true, default: '' },
    companyName: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    startDate: { type: String, trim: true, default: '' },
    endDate: { type: String, trim: true, default: '' },
    isCurrent: { type: Boolean, default: false },
    responsibilities: { type: String, default: '' },
  },
  { _id: true }
);

const educationSchema = new mongoose.Schema(
  {
    degree: { type: String, trim: true, default: '' },
    institutionName: { type: String, trim: true, default: '' },
    university: { type: String, trim: true, default: '' },
    startYear: { type: String, trim: true, default: '' },
    endYear: { type: String, trim: true, default: '' },
    grade: { type: String, trim: true, default: '' },
    description: { type: String, default: '' },
  },
  { _id: true }
);

const skillItemSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, required: true },
    category: {
      type: String,
      enum: ['technical', 'languages', 'frameworks', 'tools', 'soft'],
      default: 'technical',
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Intermediate',
    },
    proficiency: { type: Number, min: 0, max: 100, default: 75 },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: '' },
    description: { type: String, default: '' },
    technologies: [{ type: String, trim: true }],
    image: { type: String, default: '' },
    githubLink: { type: String, trim: true, default: '' },
    liveLink: { type: String, trim: true, default: '' },
    duration: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const certificationSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: '' },
    issuingOrganization: { type: String, trim: true, default: '' },
    issueDate: { type: String, trim: true, default: '' },
    credentialUrl: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const portfolioSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Portfolio title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'],
    },
    templateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Template',
      required: true,
    },
    personalInformation: {
      fullName: { type: String, trim: true, default: '' },
      designation: { type: String, trim: true, default: '' },
      profilePhoto: { type: String, default: '' },
      backgroundImage: { type: String, default: '' },
      location: { type: String, trim: true, default: '' },
      email: { type: String, trim: true, default: '' },
      phone: { type: String, trim: true, default: '' },
      shortIntro: { type: String, default: '' },
    },
    about: {
      aboutMe: { type: String, default: '' },
      careerObjective: { type: String, default: '' },
      totalExperience: { type: String, trim: true, default: '' },
      currentJobTitle: { type: String, trim: true, default: '' },
      currentCompany: { type: String, trim: true, default: '' },
    },
    experiences: [experienceSchema],
    education: [educationSchema],
    skills: [skillItemSchema],
    projects: [projectSchema],
    certifications: [certificationSchema],
    achievements: [{ type: String, trim: true }],
    socialLinks: {
      linkedin: { type: String, trim: true, default: '' },
      github: { type: String, trim: true, default: '' },
      instagram: { type: String, trim: true, default: '' },
      website: { type: String, trim: true, default: '' },
      behance: { type: String, trim: true, default: '' },
      dribbble: { type: String, trim: true, default: '' },
      twitter: { type: String, trim: true, default: '' },
      other: { type: String, trim: true, default: '' },
    },
    contactDetails: {
      publicEmail: { type: String, trim: true, default: '' },
      enableContactForm: { type: Boolean, default: true },
      location: { type: String, trim: true, default: '' },
      availability: {
        type: String,
        enum: ['Open to work', 'Freelance available', 'Not available', 'Open to collaborations'],
        default: 'Open to work',
      },
    },
    themeSettings: {
      primaryColor: { type: String, default: '#5b21b6' },
      secondaryColor: { type: String, default: '#ffffff' },
      accentColor: { type: String, default: '#7c3aed' },
      fontFamily: { type: String, default: 'Inter' },
      buttonStyle: {
        type: String,
        enum: ['rounded', 'pill', 'sharp'],
        default: 'rounded',
      },
      layoutDensity: {
        type: String,
        enum: ['comfortable', 'compact', 'spacious'],
        default: 'comfortable',
      },
    },
    sectionSettings: {
      order: {
        type: [String],
        default: ['hero', 'about', 'skills', 'experience', 'projects', 'education', 'certifications', 'contact'],
      },
      visibility: {
        hero: { type: Boolean, default: true },
        about: { type: Boolean, default: true },
        skills: { type: Boolean, default: true },
        experience: { type: Boolean, default: true },
        projects: { type: Boolean, default: true },
        education: { type: Boolean, default: true },
        certifications: { type: Boolean, default: true },
        contact: { type: Boolean, default: true },
      },
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },
    analyticsEnabled: {
      type: Boolean,
      default: true,
    },
    seoSettings: {
      metaTitle: { type: String, trim: true, default: '' },
      metaDescription: { type: String, trim: true, default: '' },
      ogImage: { type: String, default: '' },
    },
    totalViews: {
      type: Number,
      default: 0,
    },
    publishedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

portfolioSchema.index({ userId: 1, status: 1 });
portfolioSchema.index({ status: 1, publishedAt: -1 });

const Portfolio = mongoose.model('Portfolio', portfolioSchema);
export default Portfolio;
