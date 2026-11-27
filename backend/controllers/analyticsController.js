const Item = require('../models/Item');
const User = require('../models/User');

// @desc    Get dashboard statistics
// @route   GET /api/analytics/stats
// @access  Private
exports.getStats = async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Get counts
        const totalNotes = await Item.countDocuments({ user: userId, archived: { $ne: true } });
        const favoriteNotes = await Item.countDocuments({ user: userId, favorite: true, archived: { $ne: true } });
        const archivedNotes = await Item.countDocuments({ user: userId, archived: true });
        const readLater = await Item.countDocuments({ user: userId, readLater: true, archived: { $ne: true } });
        
        console.log('Stats calculated:', { totalNotes, favoriteNotes, archivedNotes, readLater });
        
        // Get tag statistics
        const allItems = await Item.find({ 
            user: userId, 
            archived: { $ne: true },
            tags: { $exists: true, $ne: [] }
        });
        
        const tagMap = new Map();
        allItems.forEach(item => {
            if (item.tags && Array.isArray(item.tags)) {
                item.tags.forEach(tag => {
                    if (tag && tag.trim()) {
                        tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
                    }
                });
            }
        });
        
        const topTags = Array.from(tagMap.entries())
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);
        
        console.log('Top tags found:', topTags);
        
        // ========== FIXED ACTIVITY SECTION ==========
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        thirtyDaysAgo.setHours(0, 0, 0, 0);
        
        // Get all notes in the last 30 days
        const notesInRange = await Item.find({
            user: userId,
            archived: { $ne: true },
            createdAt: { $gte: thirtyDaysAgo }
        });
        
        console.log(`📊 Found ${notesInRange.length} notes in last 30 days`);
        
        // Initialize last 30 days with 0
        const activityMap = new Map();
        for (let i = 0; i < 30; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);
            const dateStr = date.toISOString().split('T')[0];
            activityMap.set(dateStr, 0);
        }
        
        // Count notes per date
        notesInRange.forEach(note => {
            const dateStr = new Date(note.createdAt).toISOString().split('T')[0];
            activityMap.set(dateStr, (activityMap.get(dateStr) || 0) + 1);
        });
        
        // Convert to array and sort
        const activity = Array.from(activityMap.entries())
            .map(([date, count]) => ({ date, count }))
            .sort((a, b) => a.date.localeCompare(b.date));
        
        console.log('📊 Last 7 days activity:', activity.slice(-7));
        // ========== END OF ACTIVITY SECTION ==========
        
        // Calculate reading stats
        const itemsWithContent = await Item.find({
            user: userId,
            archived: { $ne: true },
            content: { $exists: true, $ne: "" }
        });
        
        let totalWords = 0;
        itemsWithContent.forEach(item => {
            const wordCount = item.content.trim().split(/\s+/).filter(Boolean).length;
            totalWords += wordCount;
        });
        
        const totalReadingTime = Math.ceil(totalWords / 200);
        const averageNoteLength = totalNotes > 0 ? Math.floor(totalWords / totalNotes) : 0;
        
        res.status(200).json({
            success: true,
            data: {
                counts: {
                    totalNotes,
                    favoriteNotes,
                    archivedNotes,
                    readLater
                },
                topTags,
                activity,
                readingStats: {
                    totalWords,
                    totalReadingTime,
                    averageNoteLength
                }
            }
        });
    } catch (error) {
        console.error('Analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch analytics',
            error: error.message
        });
    }
};

// @desc    Get recommendations based on reading habits
// @route   GET /api/analytics/recommendations
// @access  Private
exports.getRecommendations = async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Get user's most used tags
        const allItems = await Item.find({ 
            user: userId, 
            archived: { $ne: true },
            tags: { $exists: true, $ne: [] }
        });
        
        const tagCounts = new Map();
        allItems.forEach(item => {
            if (item.tags && Array.isArray(item.tags)) {
                item.tags.forEach(tag => {
                    tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
                });
            }
        });
        
        const topTags = Array.from(tagCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([tag]) => tag);
        
        if (topTags.length === 0) {
            return res.status(200).json({
                success: true,
                data: []
            });
        }
        
        // Find unread items with similar tags
        const recommendations = await Item.find({
            user: userId,
            readLater: true,
            archived: { $ne: true },
            tags: { $in: topTags }
        })
        .sort({ createdAt: -1 })
        .limit(5);
        
        res.status(200).json({
            success: true,
            data: recommendations
        });
    } catch (error) {
        console.error('Recommendations error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get recommendations'
        });
    }
};