const express = require('express');
const {
    createItem,
    getItems,
    getItem,
    updateItem,
    deleteItem, 
    softDelete,
    restore,
    permanentDelete,
    getTrashed
} = require('../controllers/itemController');
const { protect } = require('../middleware/auth');
const { body } = require('express-validator');

const router = express.Router();

// Apply protection to all routes
router.use(protect);

// Validation
const itemValidation = [
    body('title').notEmpty().withMessage('Title is required'),
    body('content').notEmpty().withMessage('Content is required')
];

router.delete('/:id/soft', softDelete);
router.post('/:id/restore', restore);
router.delete('/:id/permanent', permanentDelete);
router.get('/trash', getTrashed);



router.route('/')
    .post(itemValidation, createItem)
    .get(getItems);

router.route('/:id')
    .get(getItem)
    .put(updateItem)
    .delete(deleteItem);


module.exports = router;