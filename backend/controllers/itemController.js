

const Item = require('../models/Item');
const { validationResult } = require('express-validator');
const { addEmbeddingJob } = require('../services/queueService');

const calculateMetadata = (content) => {
    const wordCount = content.trim().split(/\s+/).length;
    const estimatedReadTime = Math.ceil(wordCount / 200);
    return { wordCount, estimatedReadTime };
};

const truncateContent = (content, maxLength = 90000) => {
    if (content && content.length > maxLength) {
        console.log(`⚠️ Content truncated from ${content.length} to ${maxLength} characters`);
        return content.substring(0, maxLength) + '\n\n[Content truncated due to length...]';
    }
    return content;
};

const truncateTitle = (title, maxLength = 490) => {
    if (title && title.length > maxLength) {
        return title.substring(0, maxLength - 3) + '...';
    }
    return title;
};

exports.createItem = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                success: false, 
                errors: errors.array() 
            });
        }

        let { title, content, url, source, tags, images } = req.body;
        
        content = truncateContent(content);
        title = truncateTitle(title);
        
        const metadata = calculateMetadata(content);
        
        // Process images if provided
        let processedImages = [];
        if (images && Array.isArray(images)) {
            processedImages = images.map(img => ({
                data: img.data,
                name: img.name || 'image',
                size: img.size || 0,
                type: img.type || 'image/png'
            }));
        }

        const item = await Item.create({
            title,
            content,
            url: url || '',
            source: source || 'manual',
            tags: tags || [],
            images: processedImages,
            hasImages: processedImages.length > 0,
            metadata,
            user: req.user.id
        });

        try {
            await addEmbeddingJob(item._id, title, content);
        } catch (queueError) {
            console.log('⚠️ Could not queue embedding job:', queueError.message);
        }

        res.status(201).json({
            success: true,
            data: item
        });
    } catch (error) {
        console.error('Create item error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

exports.getItems = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const startIndex = (page - 1) * limit;
        
        let filter = { 
            user: req.user.id,
            deletedAt: null 
         };
        
        if (req.query.archived === 'true') {
            filter.archived = true;
        } else if (req.query.archived !== 'true') {
            filter.archived = { $ne: true };
        }
        
        if (req.query.favorite === 'true') {
            filter.favorite = true;
        }
        
        if (req.query.readLater === 'true') {
            filter.readLater = true;
        }
        
        if (req.query.hasImages === 'true') {
            filter.hasImages = true;
        }
        
        if (req.query.search) {
            filter.$or = [
                { title: { $regex: req.query.search, $options: 'i' } },
                { content: { $regex: req.query.search, $options: 'i' } },
                { tags: { $regex: req.query.search, $options: 'i' } }
            ];
        }
        
        const items = await Item.find(filter)
            .sort({ createdAt: -1 })
            .limit(limit)
            .skip(startIndex);
        
        const total = await Item.countDocuments(filter);
        
        res.status(200).json({
            success: true,
            data: items,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get items error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

exports.getItem = async (req, res) => {
    try {
        const item = await Item.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Item not found'
            });
        }

        res.status(200).json({
            success: true,
            data: item
        });
    } catch (error) {
        console.error('Get item error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

exports.updateItem = async (req, res) => {
    try {
        let item = await Item.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Item not found'
            });
        }

        let { title, content, tags, favorite, archived, readLater, images } = req.body;
        
        if (title !== undefined) {
            item.title = truncateTitle(title);
        }
        if (content !== undefined) {
            item.content = truncateContent(content);
            item.metadata = calculateMetadata(item.content);
        }
        if (tags !== undefined) item.tags = tags;
        if (favorite !== undefined) item.favorite = favorite;
        if (archived !== undefined) item.archived = archived;
        if (readLater !== undefined) item.readLater = readLater;
        
        // Handle images update
        if (images !== undefined) {
            item.images = images.map(img => ({
                data: img.data,
                name: img.name || 'image',
                size: img.size || 0,
                type: img.type || 'image/png'
            }));
            item.hasImages = item.images.length > 0;
        }
        
        item.updatedAt = Date.now();

        await item.save();

        if (content !== undefined) {
            try {
                await addEmbeddingJob(item._id, item.title, item.content);
            } catch (queueError) {
                console.log('⚠️ Could not queue embedding job:', queueError.message);
            }
        }

        res.status(200).json({
            success: true,
            data: item
        });
    } catch (error) {
        console.error('Update item error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

exports.deleteItem = async (req, res) => {
    try {
        const item = await Item.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Item not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Item deleted successfully'
        });
    } catch (error) {
        console.error('Delete item error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Soft delete - move to trash
exports.softDelete = async (req, res) => {
    try {
        const item = await Item.findOneAndUpdate(
            { _id: req.params.id, user: req.user.id },
            { deletedAt: new Date() },
            { new: true }
        );
        
        if (!item) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }
        
        res.status(200).json({ success: true, message: 'Item moved to trash' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Restore from trash
exports.restore = async (req, res) => {
    try {
        const item = await Item.findOneAndUpdate(
            { _id: req.params.id, user: req.user.id, deletedAt: { $ne: null } },
            { deletedAt: null },
            { new: true }
        );
        
        if (!item) {
            return res.status(404).json({ success: false, message: 'Item not found in trash' });
        }
        
        res.status(200).json({ success: true, message: 'Item restored' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Permanently delete
exports.permanentDelete = async (req, res) => {
    try {
        const item = await Item.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id,
            deletedAt: { $ne: null }
        });
        
        if (!item) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }
        
        res.status(200).json({ success: true, message: 'Item permanently deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get trashed items
exports.getTrashed = async (req, res) => {
    try {
        const items = await Item.find({
            user: req.user.id,
            deletedAt: { $ne: null }
        }).sort({ deletedAt: -1 });
        
        res.status(200).json({ success: true, data: items });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};