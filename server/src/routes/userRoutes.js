const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { uploadAvatar } = require('../controllers/userController');

/**
 * @route POST /api/users/me/avatar
 */
router.post('/me/avatar', auth, upload.single('avatar'), uploadAvatar);

module.exports = router;
