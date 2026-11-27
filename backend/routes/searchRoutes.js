const express = require('express');
const {
    semanticSearch,
    askQuestion,
    getSuggestions,
    generateTitle,
    generateTags,
    generateSummary
} = require('../controllers/searchController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

// Core search routes
router.post('/semantic', semanticSearch);
router.post('/ask', askQuestion);
router.get('/suggestions', getSuggestions);

// AI helper routes (MISSING - ADD THESE)
router.post('/generate-title', generateTitle);
router.post('/generate-tags', generateTags);
router.post('/generate-summary', generateSummary);

module.exports = router;