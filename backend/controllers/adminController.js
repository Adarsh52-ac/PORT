import User from '../models/User.js';
import Portfolio from '../models/Portfolio.js';
import Template from '../models/Template.js';
import Report from '../models/Report.js';
import Notification from '../models/Notification.js';

export const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      totalPortfolios,
      publishedPortfolios,
      draftPortfolios,
      pendingReports,
      templates,
      viewsAgg,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ accountStatus: 'active' }),
      Portfolio.countDocuments(),
      Portfolio.countDocuments({ status: 'published' }),
      Portfolio.countDocuments({ status: 'draft' }),
      Report.countDocuments({ status: 'pending' }),
      Template.find().sort({ usageCount: -1 }),
      Portfolio.aggregate([{ $group: { _id: null, totalViews: { $sum: '$totalViews' } } }]),
    ]);

    const totalPortfolioViews = viewsAgg[0]?.totalViews || 0;

    res.json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        totalPortfolios,
        publishedPortfolios,
        draftPortfolios,
        totalPortfolioViews,
        pendingReports,
        templatePopularity: templates.map((t) => ({
          id: t._id,
          name: t.name,
          category: t.category,
          usageCount: t.usageCount,
          isActive: t.isActive,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminUsers = async (req, res, next) => {
  try {
    const { search = '' } = req.query;
    const filter = {};
    if (search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { email: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });
    const portfolioCounts = await Portfolio.aggregate([
      { $group: { _id: '$userId', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(portfolioCounts.map((c) => [c._id.toString(), c.count]));

    res.json({
      success: true,
      users: users.map((u) => ({
        ...u.toSafeJSON(),
        portfolioCount: countMap[u._id.toString()] || 0,
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (req, res, next) => {
  try {
    const { accountStatus } = req.body;
    if (!['active', 'blocked'].includes(accountStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid account status.' });
    }

    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot block your own admin account.' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { accountStatus },
      { new: true }
    );
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({ success: true, message: `User ${accountStatus === 'blocked' ? 'blocked' : 'unblocked'}.`, user: user.toSafeJSON() });
  } catch (error) {
    next(error);
  }
};

export const deleteAdminUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own admin account.' });
    }
    await Portfolio.deleteMany({ userId: req.params.id });
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User and their portfolios deleted.' });
  } catch (error) {
    next(error);
  }
};

export const getAdminPortfolios = async (req, res, next) => {
  try {
    const portfolios = await Portfolio.find()
      .populate('userId', 'name email')
      .populate('templateId', 'name category')
      .sort({ updatedAt: -1 });

    res.json({ success: true, portfolios });
  } catch (error) {
    next(error);
  }
};

export const adminCreateTemplate = async (req, res, next) => {
  try {
    const template = await Template.create(req.body);
    res.status(201).json({ success: true, message: 'Template created.', template });
  } catch (error) {
    next(error);
  }
};

export const adminUpdateTemplate = async (req, res, next) => {
  try {
    const template = await Template.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found.' });
    }
    res.json({ success: true, message: 'Template updated.', template });
  } catch (error) {
    next(error);
  }
};

export const adminDeleteTemplate = async (req, res, next) => {
  try {
    await Template.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Template deleted.' });
  } catch (error) {
    next(error);
  }
};

export const getAdminReports = async (req, res, next) => {
  try {
    const reports = await Report.find()
      .populate('portfolioId', 'title slug status')
      .sort({ createdAt: -1 });
    res.json({ success: true, reports });
  } catch (error) {
    next(error);
  }
};

export const updateReportStatus = async (req, res, next) => {
  try {
    const { status, adminNotes, unpublishPortfolio } = req.body;
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status, adminNotes },
      { new: true }
    );
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }
    if (unpublishPortfolio && report.portfolioId) {
      await Portfolio.findByIdAndUpdate(report.portfolioId, { status: 'draft' });
    }
    res.json({ success: true, message: 'Report updated.', report });
  } catch (error) {
    next(error);
  }
};

export const createAnnouncement = async (req, res, next) => {
  try {
    const { title, message, type = 'announcement' } = req.body;
    const notification = await Notification.create({
      title,
      message,
      type,
      isGlobal: true,
    });
    res.status(201).json({ success: true, notification });
  } catch (error) {
    next(error);
  }
};

export const getAnnouncements = async (req, res, next) => {
  try {
    const announcements = await Notification.find({ isGlobal: true }).sort({ createdAt: -1 }).limit(10);
    res.json({ success: true, announcements });
  } catch (error) {
    next(error);
  }
};
