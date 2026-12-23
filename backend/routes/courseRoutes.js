const express = require('express');
const router = express.Router();
const {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
} = require('../controllers/courseController');
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');

router.use(protect);

router.get('/', getCourses);
router.get('/:id', getCourse);
router.post('/', authorize('ADMISSION_HEAD', 'DIRECTOR'), createCourse);
router.put('/:id', authorize('ADMISSION_HEAD', 'DIRECTOR'), updateCourse);
router.delete('/:id', authorize('ADMISSION_HEAD', 'DIRECTOR'), deleteCourse);

module.exports = router;
