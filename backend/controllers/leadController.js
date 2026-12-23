const Lead = require('../models/Lead');

// GET /api/leads
exports.getLeads = async (req, res, next) => {
  try {
    let filter = {};

    // PRO sees only their own leads
    if (req.user.role === 'PRO') {
      filter.assignedProId = req.user.id;
    }
    // Field Officer sees leads of their team
    else if (req.user.role === 'FIELD_OFFICER') {
      const { User } = require('../models/User');
      const teamProIds = await require('../models/User')
        .find({ managerId: req.user.id, role: 'PRO' })
        .distinct('_id');
      filter.assignedProId = { $in: teamProIds };
    }

    if (req.query.status) filter.status = req.query.status;
    if (req.query.proId) filter.assignedProId = req.query.proId;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [leads, total] = await Promise.all([
      Lead.find(filter)
        .populate('assignedProId', 'name')
        .populate('interestedCourse', 'courseName institute category')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Lead.countDocuments(filter),
    ]);

    res.json({ leads, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
};

// GET /api/leads/:id
exports.getLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('assignedProId', 'name email')
      .populate('interestedCourse');

    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    res.json(lead);
  } catch (err) {
    next(err);
  }
};

// POST /api/leads
exports.createLead = async (req, res, next) => {
  try {
    // PROs can only create leads for themselves
    const assignedProId =
      req.user.role === 'PRO' ? req.user.id : req.body.assignedProId;

    const lead = await Lead.create({ ...req.body, assignedProId });
    res.status(201).json(lead);
  } catch (err) {
    next(err);
  }
};

// PUT /api/leads/:id
exports.updateLead = async (req, res, next) => {
  try {
    const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    res.json(lead);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/leads/:id
exports.deleteLead = async (req, res, next) => {
  try {
    await Lead.findByIdAndDelete(req.params.id);
    res.json({ message: 'Lead deleted' });
  } catch (err) {
    next(err);
  }
};
