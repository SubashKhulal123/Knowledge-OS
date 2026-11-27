const express = require('express');
const {
    getStats,
    getRecommendations
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/stats', getStats);
router.get('/recommendations', getRecommendations);

module.exports = router;