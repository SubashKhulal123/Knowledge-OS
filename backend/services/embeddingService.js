const mongoose = require('mongoose');

class EmbeddingService {
    async textSearch(userId, query, limit = 20) {
        try {
            console.log(`🔍 Searching for: "${query}"`);
            console.log(`🔍 UserId: ${userId}`);
            
            // Use mongoose connection (already connected)
            const db = mongoose.connection.db;
            const collection = db.collection('items');
            
            // FIRST: Check if any notes exist for this user
            const totalNotes = await collection.countDocuments({ user: new mongoose.Types.ObjectId(userId) });
            console.log(`📊 Total notes for user: ${totalNotes}`);
            
            if (totalNotes === 0) {
                console.log(`⚠️ No notes found!`);
                return [];
            }
            
            // Create case-insensitive regex
            const regex = new RegExp(query, 'i');
            
            // Search in title, content, and tags
            let results = await collection.find({
                user: new mongoose.Types.ObjectId(userId),
                archived: { $ne: true },
                $or: [
                    { title: regex },
                    { content: regex },
                    { tags: { $in: [regex] } }
                ]
            }).limit(limit).toArray();
            
            // If no results and query is long, try partial matching
            if (results.length === 0 && query.length > 3) {
                const partialQuery = query.substring(0, query.length - 2);
                const partialRegex = new RegExp(partialQuery, 'i');
                console.log(`🔍 No results, trying partial: "${partialQuery}"`);
                
                results = await collection.find({
                    user: new mongoose.Types.ObjectId(userId),
                    archived: { $ne: true },
                    $or: [
                        { title: partialRegex },
                        { content: partialRegex },
                        { tags: { $in: [partialRegex] } }
                    ]
                }).limit(limit).toArray();
            }
            
            console.log(`✅ Found ${results.length} results for "${query}"`);
            
            // Log found titles
            if (results.length > 0) {
                results.forEach(r => console.log(`   - Found: "${r.title}"`));
            }
            
            return results;
        } catch (error) {
            console.error('Search error:', error);
            return [];
        }
    }
}

module.exports = new EmbeddingService();