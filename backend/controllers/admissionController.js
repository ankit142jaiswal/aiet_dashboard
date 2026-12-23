const Admission = require('../models/Admission');
const Lead = require('../models/Lead');
const User = require('../models/User');

// GET /api/admissions
exports.getAdmissions = async (req, res, next) => {
  try {
    let filter = {};

    if (req.user.role === 'PRO') {
      filter.proId = req.user.id;
    } else if (req.user.role === 'FIELD_OFFICER') {
      filter.fieldOfficerId = req.user.id;
    }

    if (req.query.status) filter.status = req.query.status;
    if (req.query.proId) filter.proId = req.query.proId;
    if (req.query.fieldOfficerId) filter.fieldOfficerId = req.query.fieldOfficerId;

    // Month filter: ?month=2026-12
    if (req.query.month) {
      const [year, month] = req.query.month.split('-');
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0, 23, 59, 59);
      filter.verifiedAt = { $gte: start, $lte: end };
      filter.status = 'VERIFIED';
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [admissions, total] = await Promise.all([
      Admission.find(filter)
        .populate('proId', 'name')
        .populate('fieldOfficerId', 'name')
        .populate('courseId', 'courseName institute category courseCode')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Admission.countDocuments(filter),
    ]);

    res.json({ admissions, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
};

// GET /api/admissions/:id
exports.getAdmission = async (req, res, next) => {
  try {
    const admission = await Admission.findById(req.params.id)
      .populate('proId', 'name email phone')
      .populate('fieldOfficerId', 'name email')
      .populate('courseId')
      .populate('leadId');

    if (!admission) return res.status(404).json({ error: 'Admission not found' });
    res.json(admission);
  } catch (err) {
    next(err);
  }
};

// POST /api/admissions
// Automatically snapshots the Field Officer from the PRO's managerId
exports.createAdmission = async (req, res, next) => {
  try {
    const { leadId, studentName, phone, courseId, proId, feePaid, totalFee, academicYear, remarks } =
      req.body;

    const resolvedProId = req.user.role === 'PRO' ? req.user.id : proId;

    // Look up the PRO to snapshot their Field Officer
    const pro = await User.findById(resolvedProId);
    if (!pro || pro.role !== 'PRO') {
      return res.status(400).json({ error: 'Invalid PRO ID' });
    }

    // Snapshot field_officer_id at time of creation
    const fieldOfficerId = pro.managerId || null;

    const admission = await Admission.create({
      leadId: leadId || null,
      studentName,
      phone,
      courseId,
      proId: resolvedProId,
      fieldOfficerId, // <-- snapshotted here
      feePaid,
      totalFee,
      academicYear,
      remarks,
      status: 'PENDING',
    });

    // Update lead status to CONVERTED if linked
    if (leadId) {
      await Lead.findByIdAndUpdate(leadId, { status: 'CONVERTED' });
    }

    res.status(201).json({
      message: 'Admission recorded. Awaiting fee verification.',
      admission,
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admissions/:id/verify
// Fee verification gate — this is what credits toward targets
exports.verifyAdmission = async (req, res, next) => {
  try {
    const admission = await Admission.findById(req.params.id);
    if (!admission) return res.status(404).json({ error: 'Admission not found' });

    if (admission.status === 'VERIFIED') {
      return res.status(400).json({ error: 'Admission already verified' });
    }

    admission.status = 'VERIFIED';
    admission.verifiedAt = new Date();
    admission.verifiedBy = req.user.id;
    await admission.save();

    res.json({ message: 'Admission verified — target credit applied.', admission });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admissions/:id/cancel
exports.cancelAdmission = async (req, res, next) => {
  try {
    const admission = await Admission.findByIdAndUpdate(
      req.params.id,
      { status: 'CANCELLED' },
      { new: true }
    );
    if (!admission) return res.status(404).json({ error: 'Admission not found' });
    res.json({ message: 'Admission cancelled', admission });
  } catch (err) {
    next(err);
  }
};
