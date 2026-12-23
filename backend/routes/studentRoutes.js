const express = require('express');
const router = express.Router();
const {
  getStudents, getStudent, createStudent, updateStudent,
  deleteStudent, getStudentDashboard,
} = require('../controllers/studentController');
const protect   = require('../middleware/auth');
const authorize = require('../middleware/authorize');

router.use(protect);

// /dashboard must be before /:id to avoid route collision
router.get('/dashboard', getStudentDashboard);

router.get('/',    getStudents);
router.post('/',   createStudent);
router.get('/:id', getStudent);
router.put('/:id', updateStudent);
router.delete('/:id', authorize('FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'), deleteStudent);

module.exports = router;
