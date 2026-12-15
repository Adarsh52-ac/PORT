import Template from '../models/Template.js';

export const getTemplates = async (req, res, next) => {
  try {
    const { category, includeInactive } = req.query;
    const filter = {};
    if (includeInactive !== 'true') {
      filter.isActive = true;
    }
    if (category && category !== 'All') {
      filter.category = category;
    }

    const templates = await Template.find(filter).sort({ createdAt: 1 });
    res.json({ success: true, templates });
  } catch (error) {
    next(error);
  }
};

export const getTemplateById = async (req, res, next) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found.' });
    }
    res.json({ success: true, template });
  } catch (error) {
    next(error);
  }
};
