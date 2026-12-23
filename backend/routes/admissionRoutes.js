const express = require('express');
const router = express.Router();
const {
  getAdmissions,
  getAdmission,
  createAdmission,
  verifyAdmission,
  cancelAdmission,
} = require('../controllers/admissionController');
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');

router.use(protect);

router.get('/', getAdmissions);
router.get('/:id', getAdmission);
router.post('/', createAdmission);

// Only Field Officers and above can verify/cancel
router.patch('/:id/verify', authorize('FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'), verifyAdmission);
router.patch('/:id/cancel', authorize('FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'), cancelAdmission);

module.exports = router;
