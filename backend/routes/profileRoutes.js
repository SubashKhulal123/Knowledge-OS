const express = require('express');
const {
    getProfile,
    updateProfile,
    updateAvatar,
    changePassword,
    deleteAccount
} = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/me', getProfile);
router.put('/me', updateProfile);
router.post('/avatar', updateAvatar);
router.post('/change-password', changePassword);
router.delete('/me', deleteAccount);

module.exports = router;