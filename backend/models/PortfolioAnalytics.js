import mongoose from 'mongoose';

const portfolioAnalyticsSchema = new mongoose.Schema(
  {
    portfolioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Portfolio',
      required: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    visitorCount: {
      type: Number,
      default: 0,
    },
    visitorHashes: {
      type: [String],
      default: [],
      select: false,
    },
    sectionViews: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

portfolioAnalyticsSchema.index({ portfolioId: 1, date: 1 }, { unique: true });

const PortfolioAnalytics = mongoose.model('PortfolioAnalytics', portfolioAnalyticsSchema);
export default PortfolioAnalytics;
