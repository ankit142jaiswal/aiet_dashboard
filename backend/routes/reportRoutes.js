const express = require('express');
const router = express.Router();
const {
  getProReport,
  getFieldOfficerReport,
  getExecutiveReport,
  getDashboard,
} = require('../controllers/reportController');
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');

router.use(protect);

// Role-aware dashboard for the logged-in user
router.get('/dashboard', getDashboard);

// PRO can view own report; FO/Head/Director can view any
router.get('/pro/:proId', getProReport);

// FO and above
router.get(
  '/field-officer/:foId',
  authorize('FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'),
  getFieldOfficerReport
);

// Head and Director only
router.get(
  '/executive',
  authorize('ADMISSION_HEAD', 'DIRECTOR'),
  getExecutiveReport
);

module.exports = router;
