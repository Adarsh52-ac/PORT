import crypto from 'crypto';
import Portfolio from '../models/Portfolio.js';
import PortfolioAnalytics from '../models/PortfolioAnalytics.js';

export const recordView = async (req, res, next) => {
  try {
    const { portfolioId } = req.params;
    const { section } = req.body || {};

    const portfolio = await Portfolio.findById(portfolioId);
    if (!portfolio || portfolio.status !== 'published') {
      return res.status(404).json({ success: false, message: 'Published portfolio not found.' });
    }

    if (!portfolio.analyticsEnabled) {
      return res.json({ success: true, tracked: false });
    }

    const today = new Date().toISOString().slice(0, 10);
    const rawVisitor = `${req.ip || 'unknown'}-${req.headers['user-agent'] || ''}-${today}`;
    const visitorHash = crypto.createHash('sha256').update(rawVisitor).digest('hex').slice(0, 16);

    let record = await PortfolioAnalytics.findOne({ portfolioId, date: today }).select('+visitorHashes');
    if (!record) {
      record = new PortfolioAnalytics({
        portfolioId,
        date: today,
        viewCount: 0,
        visitorCount: 0,
        visitorHashes: [],
        sectionViews: {},
      });
    }

    record.viewCount += 1;
    if (!record.visitorHashes.includes(visitorHash)) {
      record.visitorHashes.push(visitorHash);
      record.visitorCount += 1;
    }

    if (section && typeof section === 'string') {
      const currentCount = record.sectionViews.get(section) || 0;
      record.sectionViews.set(section, currentCount + 1);
    }

    await record.save();
    await Portfolio.findByIdAndUpdate(portfolioId, { $inc: { totalViews: 1 } });

    res.json({ success: true, tracked: true });
  } catch (error) {
    next(error);
  }
};

export const getPortfolioAnalytics = async (req, res, next) => {
  try {
    const { portfolioId } = req.params;
    const portfolio = await Portfolio.findById(portfolioId);
    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    }

    if (portfolio.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const records = await PortfolioAnalytics.find({ portfolioId }).sort({ date: 1 }).limit(90);

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 86400000).toISOString().slice(0, 10);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400000).toISOString().slice(0, 10);
    const todayStr = now.toISOString().slice(0, 10);

    let totalViews = 0;
    let uniqueVisitors = 0;
    let dailyViews = 0;
    let weeklyViews = 0;
    let monthlyViews = 0;
    const sectionTotals = {};

    for (const r of records) {
      totalViews += r.viewCount;
      uniqueVisitors += r.visitorCount;
      if (r.date === todayStr) dailyViews += r.viewCount;
      if (r.date >= sevenDaysAgo) weeklyViews += r.viewCount;
      if (r.date >= thirtyDaysAgo) monthlyViews += r.viewCount;

      if (r.sectionViews) {
        for (const [sec, count] of r.sectionViews.entries()) {
          sectionTotals[sec] = (sectionTotals[sec] || 0) + count;
        }
      }
    }

    res.json({
      success: true,
      analytics: {
        analyticsEnabled: portfolio.analyticsEnabled,
        totalViews: Math.max(totalViews, portfolio.totalViews || 0),
        uniqueVisitors,
        dailyViews,
        weeklyViews,
        monthlyViews,
        dailySeries: records.map((r) => ({
          date: r.date,
          views: r.viewCount,
          visitors: r.visitorCount,
        })),
        sectionTotals,
      },
    });
  } catch (error) {
    next(error);
  }
};
