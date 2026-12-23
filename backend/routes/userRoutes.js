const express = require('express');
const router = express.Router();
const { getUsers, getUser, getTeam, updateUser, deleteUser } = require('../controllers/userController');
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');

router.use(protect);

router.get('/', authorize('FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'), getUsers);
router.get('/team/:fieldOfficerId', authorize('FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR'), getTeam);
router.get('/:id', getUser);
router.put('/:id', authorize('ADMISSION_HEAD', 'DIRECTOR'), updateUser);
router.delete('/:id', authorize('ADMISSION_HEAD', 'DIRECTOR'), deleteUser);

module.exports = router;
