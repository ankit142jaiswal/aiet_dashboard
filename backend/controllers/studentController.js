const Student = require('../models/Student');
const User = require('../models/User');
const mongoose = require('mongoose');

// ── GET /api/students ──────────────────────────────────────────────────────
// PRO → own referrals | FO → their team | HEAD/DIR → all
exports.getStudents = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'PRO') filter.proId = req.user.id;
    else if (req.user.role === 'FIELD_OFFICER') filter.fieldOfficerId = req.user.id;

    if (req.query.status)        filter.status        = req.query.status;
    if (req.query.source)        filter.source        = req.query.source;
    if (req.query.proId)         filter.proId         = req.query.proId;
    if (req.query.fieldOfficerId) filter.fieldOfficerId = req.query.fieldOfficerId;

    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;

    const [students, total] = await Promise.all([
      Student.find(filter)
        .populate('proId', 'name')
        .populate('fieldOfficerId', 'name')
        .populate('interestedCourseId', 'courseName institute category')
        .populate('createdBy', 'name role')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Student.countDocuments(filter),
    ]);

    res.json({ students, total, page, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

// ── GET /api/students/:id ──────────────────────────────────────────────────
exports.getStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('proId', 'name email phone')
      .populate('fieldOfficerId', 'name email phone')
      .populate('interestedCourseId')
      .populate('createdBy', 'name role')
      .populate('admissionId');

    if (!student) return res.status(404).json({ error: 'Student not found' });
    if (req.user.role === 'PRO' && student.proId?._id?.toString() !== req.user.id)
      return res.status(403).json({ error: 'Access denied' });

    res.json(student);
  } catch (err) { next(err); }
};

// ── POST /api/students ─────────────────────────────────────────────────────
// Auto-resolves fieldOfficerId from PRO.managerId for PRO_REFERRED (mirrors Admission logic)
exports.createStudent = async (req, res, next) => {
  try {
    const {
      name, phone, email, address, dateOfBirth, gender,
      interestedCourseId, interestedCourseText,
      source, proId: bodyProId, fieldOfficerId: bodyFoId,
      status, notes,
    } = req.body;

    let resolvedProId = null;
    let resolvedFoId  = null;

    if (source === 'PRO_REFERRED') {
      const proIdToUse = req.user.role === 'PRO' ? req.user.id : bodyProId;
      if (!proIdToUse) return res.status(400).json({ error: 'proId required for PRO_REFERRED' });
      const pro = await User.findById(proIdToUse);
      if (!pro || pro.role !== 'PRO') return res.status(400).json({ error: 'Invalid PRO' });
      resolvedProId = pro._id;
      resolvedFoId  = pro.managerId || null;   // snapshot

    } else if (source === 'FO_REFERRED') {
      const foIdToUse = req.user.role === 'FIELD_OFFICER' ? req.user.id : bodyFoId;
      if (!foIdToUse) return res.status(400).json({ error: 'fieldOfficerId required for FO_REFERRED' });
      const fo = await User.findById(foIdToUse);
      if (!fo || fo.role !== 'FIELD_OFFICER') return res.status(400).json({ error: 'Invalid FO' });
      resolvedFoId = fo._id;
    }

    const student = await Student.create({
      name, phone,
      email: email || null,
      address, notes,
      dateOfBirth: dateOfBirth || null,
      gender: gender || null,
      interestedCourseId: interestedCourseId || null,
      interestedCourseText,
      source,
      proId: resolvedProId,
      fieldOfficerId: resolvedFoId,
      createdBy: req.user.id,
      status: status || 'ENQUIRY',
    });

    await student.populate([
      { path: 'proId', select: 'name' },
      { path: 'fieldOfficerId', select: 'name' },
      { path: 'interestedCourseId', select: 'courseName institute' },
    ]);

    res.status(201).json({ message: 'Student registered', student });
  } catch (err) { next(err); }
};

// ── PUT /api/students/:id ──────────────────────────────────────────────────
exports.updateStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ error: 'Student not found' });
    if (req.user.role === 'PRO' && student.proId?.toString() !== req.user.id)
      return res.status(403).json({ error: 'Access denied' });

    const fields = [
      'name', 'phone', 'email', 'address', 'dateOfBirth', 'gender',
      'interestedCourseId', 'interestedCourseText', 'status', 'notes', 'admissionId',
    ];
    if (['FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'].includes(req.user.role))
      fields.push('source', 'proId', 'fieldOfficerId');

    fields.forEach((f) => { if (req.body[f] !== undefined) student[f] = req.body[f]; });
    await student.save();

    await student.populate([
      { path: 'proId', select: 'name' },
      { path: 'fieldOfficerId', select: 'name' },
      { path: 'interestedCourseId', select: 'courseName institute' },
    ]);
    res.json({ message: 'Student updated', student });
  } catch (err) { next(err); }
};

// ── DELETE /api/students/:id  (soft-delete → DROPPED) ─────────────────────
exports.deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id, { status: 'DROPPED' }, { new: true }
    );
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json({ message: 'Student marked as dropped', student });
  } catch (err) { next(err); }
};

// ── GET /api/students/dashboard ───────────────────────────────────────────
// Role-scoped stats — mirrors the admission dashboard pattern
//
// PRO view   : own referred students — status counts, source breakdown, recent 10
// FO view    : all students under their FO id — per-PRO breakdown
// HEAD/DIR   : all students — per-FO breakdown + grand totals
exports.getStudentDashboard = async (req, res, next) => {
  try {
    // Build the base match filter for the requesting user
    let match = {};
    if (req.user.role === 'PRO')           match.proId          = new mongoose.Types.ObjectId(req.user.id);
    else if (req.user.role === 'FIELD_OFFICER') match.fieldOfficerId = new mongoose.Types.ObjectId(req.user.id);

    // ── Status counts ──────────────────────────────────────────
    const statusAgg = await Student.aggregate([
      { $match: match },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const byStatus = { ENQUIRY: 0, COUNSELLED: 0, ENROLLED: 0, DROPPED: 0 };
    statusAgg.forEach(({ _id, count }) => { if (_id in byStatus) byStatus[_id] = count; });
    const total = Object.values(byStatus).reduce((s, v) => s + v, 0);

    // ── Source counts ──────────────────────────────────────────
    const sourceAgg = await Student.aggregate([
      { $match: match },
      { $group: { _id: '$source', count: { $sum: 1 } } },
    ]);
    const bySource = { PRO_REFERRED: 0, FO_REFERRED: 0, WALK_IN: 0, ONLINE: 0, CAMP: 0, OTHER: 0 };
    sourceAgg.forEach(({ _id, count }) => { if (_id in bySource) bySource[_id] = count; });

    const conversionRate = total > 0 ? Math.round((byStatus.ENROLLED / total) * 100) : 0;

    // ── Per-PRO breakdown (FO view) ────────────────────────────
    let proBreakdown = [];
    if (req.user.role === 'FIELD_OFFICER') {
      proBreakdown = await Student.aggregate([
        { $match: match },
        { $group: {
            _id: '$proId',
            total:      { $sum: 1 },
            enrolled:   { $sum: { $cond: [{ $eq: ['$status', 'ENROLLED']   }, 1, 0] } },
            counselled: { $sum: { $cond: [{ $eq: ['$status', 'COUNSELLED'] }, 1, 0] } },
            dropped:    { $sum: { $cond: [{ $eq: ['$status', 'DROPPED']    }, 1, 0] } },
          },
        },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'pro' } },
        { $unwind: { path: '$pro', preserveNullAndEmptyArrays: true } },
        { $project: { proId: '$_id', name: '$pro.name', total: 1, enrolled: 1, counselled: 1, dropped: 1 } },
        { $sort: { total: -1 } },
      ]);
    }

    // ── Per-FO breakdown (HEAD/DIRECTOR view) ─────────────────
    let foBreakdown = [];
    if (['ADMISSION_HEAD', 'DIRECTOR'].includes(req.user.role)) {
      foBreakdown = await Student.aggregate([
        { $match: match },
        { $group: {
            _id: '$fieldOfficerId',
            total:      { $sum: 1 },
            enrolled:   { $sum: { $cond: [{ $eq: ['$status', 'ENROLLED']   }, 1, 0] } },
            counselled: { $sum: { $cond: [{ $eq: ['$status', 'COUNSELLED'] }, 1, 0] } },
            walkIn:     { $sum: { $cond: [{ $eq: ['$source', 'WALK_IN']    }, 1, 0] } },
          },
        },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'fo' } },
        { $unwind: { path: '$fo', preserveNullAndEmptyArrays: true } },
        { $project: { foId: '$_id', name: { $ifNull: ['$fo.name', 'Direct / Walk-in'] }, total: 1, enrolled: 1, counselled: 1, walkIn: 1 } },
        { $sort: { total: -1 } },
      ]);
    }

    // ── Recent 10 ──────────────────────────────────────────────
    const recent = await Student.find(match)
      .populate('proId', 'name')
      .populate('fieldOfficerId', 'name')
      .populate('interestedCourseId', 'courseName institute')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // ── Monthly trend (last 6 months) ─────────────────────────
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyTrend = await Student.aggregate([
      { $match: { ...match, createdAt: { $gte: sixMonthsAgo } } },
      { $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          total:    { $sum: 1 },
          enrolled: { $sum: { $cond: [{ $eq: ['$status', 'ENROLLED'] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $project: {
          _id: 0,
          month: { $concat: [
            { $toString: '$_id.year' }, '-',
            { $cond: [{ $lt: ['$_id.month', 10] },
              { $concat: ['0', { $toString: '$_id.month' }] },
              { $toString: '$_id.month' }] },
          ]},
          total: 1, enrolled: 1,
        },
      },
    ]);

    res.json({ total, byStatus, bySource, conversionRate, proBreakdown, foBreakdown, recent, monthlyTrend });
  } catch (err) { next(err); }
};
