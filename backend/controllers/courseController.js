const Course = require('../models/Course');

// GET /api/courses
exports.getCourses = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.institute) filter.institute = req.query.institute;
    if (req.query.category) filter.category = req.query.category;

    const courses = await Course.find({ ...filter, isActive: true }).sort({
      institute: 1,
      category: 1,
      courseName: 1,
    });

    res.json(courses);
  } catch (err) {
    next(err);
  }
};

// GET /api/courses/:id
exports.getCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json(course);
  } catch (err) {
    next(err);
  }
};

// POST /api/courses
exports.createCourse = async (req, res, next) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json(course);
  } catch (err) {
    next(err);
  }
};

// PUT /api/courses/:id
exports.updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json(course);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/courses/:id  (soft delete)
exports.deleteCourse = async (req, res, next) => {
  try {
    await Course.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Course deactivated' });
  } catch (err) {
    next(err);
  }
};
