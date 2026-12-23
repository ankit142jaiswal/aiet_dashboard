const Admission = require('../models/Admission');
const User = require('../models/User');
const mongoose = require('mongoose');

// Helper: get month date range from "YYYY-MM" string
const monthRange = (monthStr) => {
  const [year, month] = monthStr.split('-').map(Number);
  return {
    $gte: new Date(year, month - 1, 1),
    $lte: new Date(year, month, 0, 23, 59, 59),
  };
};

// ─── PRO REPORT ───────────────────────────────────────────────
// GET /api/reports/pro/:proId?month=2026-12
exports.getProReport = async (req, res, next) => {
  try {
    const { proId } = req.params;
    const month = req.query.month || new Date().toISOString().slice(0, 7);

    const pro = await User.findById(proId).select('name email role monthlyTarget managerId');
    if (!pro || pro.role !== 'PRO') {
      return res.status(404).json({ error: 'PRO not found' });
    }

    const matchStage = {
      proId: new mongoose.Types.ObjectId(proId),
      status: 'VERIFIED',
      verifiedAt: monthRange(month),
    };

    const [stats] = await Admission.aggregate([
      { $match: matchStage },
      {
        $lookup: {
          from: 'courses',
          localField: 'courseId',
          foreignField: '_id',
          as: 'course',
        },
      },
      { $unwind: '$course' },
      {
        $group: {
          _id: null,
          totalAdmissions: { $sum: 1 },
          aietCount: {
            $sum: { $cond: [{ $eq: ['$course.institute', 'AIET'] }, 1, 0] },
          },
          nsdpiCount: {
            $sum: { $cond: [{ $eq: ['$course.institute', 'NSDPI'] }, 1, 0] },
          },
          totalFeeCollected: { $sum: '$feePaid' },
        },
      },
    ]);

    const completed = stats ? stats.totalAdmissions : 0;
    const target = pro.monthlyTarget;

    // Incentive calculation:
    //   < 5 admissions: ₹0 (base salary locked)
    //   ≥ 5 admissions: ₹16,500 base + ₹1,500 per admission above 5
    const baseSalaryUnlocked = completed >= 5;
    const baseSalary = baseSalaryUnlocked ? 16500 : 0;
    const extraAdmissions = Math.max(0, completed - 5);
    const incentiveEarned = extraAdmissions * 1500;

    res.json({
      month,
      pro: { id: pro._id, name: pro.name, email: pro.email },
      target,
      completed,
      targetCompletionPct: target > 0 ? Math.round((completed / target) * 100) : 0,
      aietAdmissions: stats?.aietCount || 0,
      nsdpiAdmissions: stats?.nsdpiCount || 0,
      totalFeeCollected: stats?.totalFeeCollected || 0,
      compensation: {
        baseSalaryUnlocked,
        baseSalary,
        extraAdmissions,
        incentiveEarned,
        totalPayout: baseSalary + incentiveEarned,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── FIELD OFFICER REPORT ─────────────────────────────────────
// GET /api/reports/field-officer/:foId?month=2026-12
exports.getFieldOfficerReport = async (req, res, next) => {
  try {
    const { foId } = req.params;
    const month = req.query.month || new Date().toISOString().slice(0, 7);

    const fo = await User.findById(foId).select('name email role monthlyTarget');
    if (!fo || fo.role !== 'FIELD_OFFICER') {
      return res.status(404).json({ error: 'Field Officer not found' });
    }

    const dateRange = monthRange(month);

    // Team total (rolled up from all PROs under this FO)
    const [teamStats] = await Admission.aggregate([
      {
        $match: {
          fieldOfficerId: new mongoose.Types.ObjectId(foId),
          status: 'VERIFIED',
          verifiedAt: dateRange,
        },
      },
      {
        $lookup: { from: 'courses', localField: 'courseId', foreignField: '_id', as: 'course' },
      },
      { $unwind: '$course' },
      {
        $group: {
          _id: null,
          totalAdmissions: { $sum: 1 },
          aietTotal: {
            $sum: { $cond: [{ $eq: ['$course.institute', 'AIET'] }, 1, 0] },
          },
          nsdpiTotal: {
            $sum: { $cond: [{ $eq: ['$course.institute', 'NSDPI'] }, 1, 0] },
          },
          totalRevenue: { $sum: '$feePaid' },
        },
      },
    ]);

    // Per-PRO breakdown
    const proBreakdown = await Admission.aggregate([
      {
        $match: {
          fieldOfficerId: new mongoose.Types.ObjectId(foId),
          status: 'VERIFIED',
          verifiedAt: dateRange,
        },
      },
      {
        $lookup: { from: 'courses', localField: 'courseId', foreignField: '_id', as: 'course' },
      },
      { $unwind: '$course' },
      {
        $group: {
          _id: '$proId',
          admissionsDone: { $sum: 1 },
          aietCount: {
            $sum: { $cond: [{ $eq: ['$course.institute', 'AIET'] }, 1, 0] },
          },
          nsdpiCount: {
            $sum: { $cond: [{ $eq: ['$course.institute', 'NSDPI'] }, 1, 0] },
          },
          revenue: { $sum: '$feePaid' },
        },
      },
      {
        $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'pro' },
      },
      { $unwind: '$pro' },
      {
        $project: {
          proId: '$_id',
          proName: '$pro.name',
          monthlyTarget: '$pro.monthlyTarget',
          admissionsDone: 1,
          aietCount: 1,
          nsdpiCount: 1,
          revenue: 1,
        },
      },
      { $sort: { admissionsDone: -1 } },
    ]);

    const totalAdmissions = teamStats?.totalAdmissions || 0;
    const teamTarget = fo.monthlyTarget;

    res.json({
      month,
      fieldOfficer: { id: fo._id, name: fo.name },
      teamTarget,
      totalTeamAdmissions: totalAdmissions,
      teamTargetCompletionPct:
        teamTarget > 0 ? Math.round((totalAdmissions / teamTarget) * 100) : 0,
      aietTotal: teamStats?.aietTotal || 0,
      nsdpiTotal: teamStats?.nsdpiTotal || 0,
      totalTeamRevenue: teamStats?.totalRevenue || 0,
      proBreakdown,
    });
  } catch (err) {
    next(err);
  }
};

// ─── EXECUTIVE REPORT (Admission Head / Director) ─────────────
// GET /api/reports/executive?month=2026-12
exports.getExecutiveReport = async (req, res, next) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);

    const fieldOfficerRows = await Admission.aggregate([
      {
        $match: {
          status: 'VERIFIED',
          verifiedAt: monthRange(month),
        },
      },
      {
        $lookup: { from: 'courses', localField: 'courseId', foreignField: '_id', as: 'course' },
      },
      { $unwind: '$course' },
      {
        $group: {
          _id: '$fieldOfficerId',
          verifiedAdmissions: { $sum: 1 },
          aietCount: {
            $sum: { $cond: [{ $eq: ['$course.institute', 'AIET'] }, 1, 0] },
          },
          nsdpiCount: {
            $sum: { $cond: [{ $eq: ['$course.institute', 'NSDPI'] }, 1, 0] },
          },
          totalRevenue: { $sum: '$feePaid' },
        },
      },
      {
        $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'fo' },
      },
      { $unwind: { path: '$fo', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          fieldOfficerId: '$_id',
          fieldOfficerName: '$fo.name',
          monthlyTarget: '$fo.monthlyTarget',
          verifiedAdmissions: 1,
          aietCount: 1,
          nsdpiCount: 1,
          totalRevenue: 1,
        },
      },
      { $sort: { verifiedAdmissions: -1 } },
    ]);

    const grandTotal = fieldOfficerRows.reduce((s, r) => s + r.verifiedAdmissions, 0);
    const grandRevenue = fieldOfficerRows.reduce((s, r) => s + r.totalRevenue, 0);

    res.json({
      month,
      grandTotalAdmissions: grandTotal,
      grandTotalRevenue: grandRevenue,
      fieldOfficers: fieldOfficerRows,
    });
  } catch (err) {
    next(err);
  }
};

// ─── DASHBOARD SUMMARY (current user context) ─────────────────
// GET /api/reports/dashboard
exports.getDashboard = async (req, res, next) => {
  try {
    const month = new Date().toISOString().slice(0, 7);
    const dateRange = monthRange(month);

    if (req.user.role === 'PRO') {
      // Reuse PRO report logic
      req.params = { proId: req.user.id };
      req.query = { month };
      return exports.getProReport(req, res, next);
    }

    if (req.user.role === 'FIELD_OFFICER') {
      req.params = { foId: req.user.id };
      req.query = { month };
      return exports.getFieldOfficerReport(req, res, next);
    }

    // Head / Director — executive view
    return exports.getExecutiveReport(req, res, next);
  } catch (err) {
    next(err);
  }
};
