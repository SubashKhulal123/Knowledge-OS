const Item = require('../models/Item');

// @desc    Export all user data
// @route   GET /api/data/export
// @access  Private
exports.exportData = async (req, res) => {
    try {
        const items = await Item.find({ user: req.user.id }).sort({ createdAt: -1 });
        
        const exportData = {
            version: '1.0',
            exportedAt: new Date().toISOString(),
            user: {
                id: req.user.id,
                email: req.user.email,
                name: req.user.name
            },
            stats: {
                totalNotes: items.length,
                totalImages: items.reduce((sum, i) => sum + (i.images?.length || 0), 0)
            },
            notes: items.map(item => ({
                id: item._id,
                title: item.title,
                content: item.content,
                tags: item.tags,
                images: item.images,
                favorite: item.favorite,
                archived: item.archived,
                readLater: item.readLater,
                url: item.url,
                source: item.source,
                createdAt: item.createdAt,
                updatedAt: item.updatedAt
            }))
        };
        
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename=knowledge-os-backup-${Date.now()}.json`);
        res.status(200).json(exportData);
    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ success: false, message: 'Export failed' });
    }
};

// @desc    Import data
// @route   POST /api/data/import
// @access  Private

exports.importData = async (req, res) => {
    try {
        const { notes } = req.body;
        
        if (!notes || !Array.isArray(notes)) {
            return res.status(400).json({ success: false, message: 'Invalid data format' });
        }
        
        console.log(`📥 Importing ${notes.length} notes...`);
        
        let imported = 0;
        let skipped = 0;
        
        for (const note of notes) {
            // Check if note already exists (by title + content hash or just create new)
            const exists = await Item.findOne({
                user: req.user.id,
                title: note.title,
                content: note.content
            });
            
            if (!exists) {
                await Item.create({
                    title: note.title,
                    content: note.content,
                    tags: note.tags || [],
                    images: note.images || [],
                    favorite: note.favorite || false,
                    archived: note.archived || false,
                    readLater: note.readLater || false,
                    url: note.url || '',
                    source: note.source || 'import',
                    user: req.user.id
                });
                imported++;
            } else {
                skipped++;
            }
        }
        
        console.log(`✅ Imported: ${imported}, Skipped: ${skipped}`);
        
        res.status(200).json({
            success: true,
            message: `Imported ${imported} notes, skipped ${skipped} duplicates`
        });
    } catch (error) {
        console.error('Import error:', error);
        res.status(500).json({ success: false, message: 'Import failed: ' + error.message });
    }
};