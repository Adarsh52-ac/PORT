import Portfolio from '../models/Portfolio.js';
import Template from '../models/Template.js';
import PortfolioAnalytics from '../models/PortfolioAnalytics.js';
import Report from '../models/Report.js';
import { generatePortfolioPDF } from '../services/pdfService.js';
import { sendEmail } from '../services/emailService.js';

const slugify = (text) =>
  String(text || 'portfolio')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'portfolio';

const generateUniqueSlug = async (baseName, excludeId = null) => {
  const base = slugify(baseName);
  let candidate = base;
  let counter = 1;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const existing = await Portfolio.findOne(query).select('_id');
    if (!existing) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
};

export const createPortfolio = async (req, res, next) => {
  try {
    const data = req.body;
    let templateId = data.templateId;

    if (!templateId) {
      const defaultTpl = await Template.findOne({ isActive: true });
      if (!defaultTpl) {
        return res.status(400).json({ success: false, message: 'No active template available.' });
      }
      templateId = defaultTpl._id;
    } else {
      const tpl = await Template.findById(templateId);
      if (!tpl) {
        return res.status(404).json({ success: false, message: 'Selected template not found.' });
      }
    }

    const baseTitle =
      data.title ||
      (data.personalInformation?.fullName ? `${data.personalInformation.fullName}'s Portfolio` : 'My Portfolio');

    const requestedSlug = data.slug || data.personalInformation?.fullName || baseTitle;
    const uniqueSlug = await generateUniqueSlug(requestedSlug);

    const portfolio = await Portfolio.create({
      userId: req.user._id,
      title: baseTitle,
      slug: uniqueSlug,
      templateId,
      personalInformation: data.personalInformation || {},
      about: data.about || {},
      experiences: data.experiences || [],
      education: data.education || [],
      skills: data.skills || [],
      projects: data.projects || [],
      certifications: data.certifications || [],
      achievements: data.achievements || [],
      socialLinks: data.socialLinks || {},
      contactDetails: data.contactDetails || {},
      themeSettings: data.themeSettings || {},
      sectionSettings: data.sectionSettings || undefined,
      seoSettings: data.seoSettings || {
        metaTitle: baseTitle,
        metaDescription: data.personalInformation?.shortIntro || '',
      },
      status: data.status === 'published' ? 'published' : 'draft',
      publishedAt: data.status === 'published' ? new Date() : undefined,
    });

    await Template.findByIdAndUpdate(templateId, { $inc: { usageCount: 1 } });

    const populated = await Portfolio.findById(portfolio._id).populate('templateId');

    res.status(201).json({
      success: true,
      message: 'Portfolio created successfully.',
      portfolio: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyPortfolios = async (req, res, next) => {
  try {
    const portfolios = await Portfolio.find({ userId: req.user._id })
      .populate('templateId', 'name category componentKey previewImage accentPreview isPremium')
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      portfolios,
    });
  } catch (error) {
    next(error);
  }
};

export const getPortfolioById = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id).populate('templateId');
    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    }

    if (portfolio.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied to this portfolio.' });
    }

    res.json({
      success: true,
      portfolio,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePortfolio = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    }

    if (portfolio.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this portfolio.' });
    }

    const updates = { ...req.body };
    delete updates.userId;
    delete updates._id;
    delete updates.totalViews;

    if (updates.slug) {
      const normalized = slugify(updates.slug);
      const conflict = await Portfolio.findOne({ slug: normalized, _id: { $ne: portfolio._id } });
      if (conflict) {
        return res.status(409).json({ success: false, message: 'This portfolio URL slug is already taken.' });
      }
      updates.slug = normalized;
    }

    const updated = await Portfolio.findByIdAndUpdate(portfolio._id, updates, {
      new: true,
      runValidators: true,
    }).populate('templateId');

    res.json({
      success: true,
      message: 'Portfolio saved.',
      portfolio: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deletePortfolio = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    }

    if (portfolio.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this portfolio.' });
    }

    await PortfolioAnalytics.deleteMany({ portfolioId: portfolio._id });
    await Report.deleteMany({ portfolioId: portfolio._id });
    await Portfolio.findByIdAndDelete(portfolio._id);

    res.json({ success: true, message: 'Portfolio deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

export const duplicatePortfolio = async (req, res, next) => {
  try {
    const source = await Portfolio.findById(req.params.id);
    if (!source) {
      return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    }

    if (source.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to duplicate this portfolio.' });
    }

    const plain = source.toObject();
    delete plain._id;
    delete plain.createdAt;
    delete plain.updatedAt;
    delete plain.publishedAt;

    plain.title = `${source.title} (Copy)`;
    plain.slug = await generateUniqueSlug(`${source.slug}-copy`);
    plain.status = 'draft';
    plain.totalViews = 0;

    const duplicated = await Portfolio.create(plain);
    const populated = await Portfolio.findById(duplicated._id).populate('templateId');

    res.status(201).json({
      success: true,
      message: 'Portfolio duplicated successfully.',
      portfolio: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const publishPortfolio = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    }

    if (portfolio.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to publish this portfolio.' });
    }

    portfolio.status = 'published';
    if (!portfolio.publishedAt) {
      portfolio.publishedAt = new Date();
    }
    await portfolio.save();

    const populated = await Portfolio.findById(portfolio._id).populate('templateId');

    res.json({
      success: true,
      message: 'Portfolio published successfully!',
      portfolio: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const unpublishPortfolio = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    }

    if (portfolio.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to unpublish this portfolio.' });
    }

    portfolio.status = 'draft';
    await portfolio.save();

    const populated = await Portfolio.findById(portfolio._id).populate('templateId');

    res.json({
      success: true,
      message: 'Portfolio moved back to draft.',
      portfolio: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const checkSlugAvailability = async (req, res, next) => {
  try {
    const normalized = slugify(req.params.slug);
    const excludeId = req.query.excludeId;
    const query = { slug: normalized };
    if (excludeId) query._id = { $ne: excludeId };

    const existing = await Portfolio.findOne(query).select('_id');
    res.json({
      success: true,
      slug: normalized,
      available: !existing,
    });
  } catch (error) {
    next(error);
  }
};

export const downloadPortfolioPDF = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id).populate('templateId');
    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    }

    if (portfolio.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const pdfBuffer = await generatePortfolioPDF(portfolio);
    const filename = `${portfolio.slug || 'portfolio'}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

export const getPublicPortfolio = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findOne({
      slug: req.params.slug.toLowerCase(),
      status: 'published',
    })
      .populate('templateId', 'name category componentKey accentPreview')
      .select('-__v');

    if (!portfolio) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio not found or is not currently published.',
      });
    }

    res.json({
      success: true,
      portfolio,
    });
  } catch (error) {
    next(error);
  }
};

export const downloadPublicPortfolioPDF = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findOne({
      slug: req.params.slug.toLowerCase(),
      status: 'published',
    }).populate('templateId');

    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Published portfolio not found.' });
    }

    const pdfBuffer = await generatePortfolioPDF(portfolio);
    const filename = `${portfolio.slug || 'portfolio'}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

export const submitPublicContact = async (req, res, next) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, and message are required.' });
    }

    const portfolio = await Portfolio.findOne({
      slug: req.params.slug.toLowerCase(),
      status: 'published',
    }).populate('userId', 'email name');

    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    }

    const recipient =
      portfolio.contactDetails?.publicEmail ||
      portfolio.personalInformation?.email ||
      portfolio.userId?.email;

    if (recipient) {
      await sendEmail({
        to: recipient,
        subject: `New portfolio inquiry from ${name} (${portfolio.title})`,
        text: `From: ${name} <${email}>\n\n${message}`,
        html: `<p><strong>From:</strong> ${name} (${email})</p><p><strong>Portfolio:</strong> ${portfolio.title}</p><p>${message}</p>`,
      }).catch((err) => console.warn('Contact email failed:', err.message));
    }

    res.json({ success: true, message: 'Your message has been sent!' });
  } catch (error) {
    next(error);
  }
};

export const reportPublicPortfolio = async (req, res, next) => {
  try {
    const { reason, reporterEmail } = req.body;
    if (!reason || !reason.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide a reason for reporting.' });
    }

    const portfolio = await Portfolio.findOne({
      slug: req.params.slug.toLowerCase(),
      status: 'published',
    });

    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Portfolio not found.' });
    }

    await Report.create({
      portfolioId: portfolio._id,
      reporterEmail: reporterEmail || '',
      reason: reason.trim(),
    });

    res.status(201).json({ success: true, message: 'Report submitted for administrator review.' });
  } catch (error) {
    next(error);
  }
};
