const User = require('../models/User');

// GET /api/users  (Admin/Head/Director can list all; Field Officer sees own team)
exports.getUsers = async (req, res, next) => {
  try {
    let filter = { isActive: true };

    if (req.user.role === 'FIELD_OFFICER') {
      // Field Officers only see their PROs
      filter = { managerId: req.user.id, role: 'PRO' };
    } else if (req.user.role === 'PRO') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const users = await User.find(filter)
      .populate('managerId', 'name role')
      .select('-password')
      .sort({ role: 1, name: 1 });

    res.json(users);
  } catch (err) {
    next(err);
  }
};

// GET /api/users/:id
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('managerId', 'name role email')
      .select('-password');

    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
};

// GET /api/users/team/:fieldOfficerId  — all PROs under a Field Officer
exports.getTeam = async (req, res, next) => {
  try {
    const pros = await User.find({
      managerId: req.params.fieldOfficerId,
      role: 'PRO',
      isActive: true,
    }).select('-password');

    res.json(pros);
  } catch (err) {
    next(err);
  }
};

// PUT /api/users/:id
exports.updateUser = async (req, res, next) => {
  try {
    const { name, phone, managerId, monthlyTarget, isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, phone, managerId, monthlyTarget, isActive },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/users/:id  (soft delete)
exports.deleteUser = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'User deactivated' });
  } catch (err) {
    next(err);
  }
};
