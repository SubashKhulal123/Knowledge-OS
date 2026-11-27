
const embeddingService = require('../services/embeddingService');
const geminiService = require('../services/geminiService');
const Item = require('../models/Item');

// Improved keyword extraction function
function extractKeywords(question) {
    // Remove question words and common stop words
    const stopWords = [
        'what', 'is', 'are', 'was', 'were', 'do', 'does', 'did', 'can', 'could', 'will', 'would', 
        'should', 'may', 'might', 'the', 'a', 'an', 'of', 'to', 'in', 'for', 'on', 'with', 'by', 
        'about', 'like', 'through', 'during', 'before', 'after', 'above', 'below', 'between', 
        'from', 'up', 'down', 'off', 'over', 'under', 'again', 'further', 'then', 'once', 'here', 
        'there', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 
        'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'that', 'then', 'these', 'those', 
        'too', 'very', 'just', 'but', 'who', 'whom', 'whose', 'which', 'where', 'when', 'why', 'how'
    ];
    
    // Remove punctuation and convert to lowercase
    let cleanQuestion = question.toLowerCase().replace(/[^\w\s]/g, '');
    let words = cleanQuestion.split(/\s+/);
    
    // Filter out stop words and short words
    let keywords = words.filter(word => 
        word.length > 2 && !stopWords.includes(word)
    );
    
    // If no keywords found, use the first few meaningful words
    if (keywords.length === 0) {
        keywords = words.filter(word => word.length > 2).slice(0, 3);
    }
    
    console.log(`📝 Extracted keywords: ${keywords.join(', ')}`);
    
    // Also try single-word searches for better matching
    return { keywords, searchQuery: keywords.join(' ') };
}

// Also try individual keyword searches
async function multiKeywordSearch(userId, keywords, limit = 5) {
    const results = [];
    const seen = new Set();
    
    for (const keyword of keywords) {
        const items = await embeddingService.textSearch(userId, keyword, limit);
        for (const item of items) {
            if (!seen.has(item._id.toString())) {
                seen.add(item._id.toString());
                results.push(item);
            }
        }
    }
    
    return results.slice(0, limit);
}

exports.semanticSearch = async (req, res) => {
    try {
        const { query, limit = 20 } = req.body;
        
        if (!query || query.trim().length === 0) {
            return res.status(400).json({ success: false, message: 'Search query is required' });
        }
        
        const results = await embeddingService.textSearch(req.user.id, query, parseInt(limit));
        
        res.status(200).json({
            success: true,
            data: results,
            query,
            count: results.length,
            aiAvailable: geminiService.isAIAvailable()
        });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ success: false, message: 'Search failed' });
    }
};

exports.askQuestion = async (req, res) => {
    try {
        const { question } = req.body;
        
        console.log(`🤖 Ask AI Question: "${question}"`);
        
        if (!question || question.trim().length === 0) {
            return res.status(400).json({ success: false, message: 'Question is required' });
        }
        
        // Extract keywords from question
        const { keywords, searchQuery } = extractKeywords(question);
        console.log(`🔍 Searching with: "${searchQuery}"`);
        console.log(`🔍 Individual keywords: ${keywords.join(', ')}`);
        
        // Try multi-keyword search first
        let relevantItems = await multiKeywordSearch(req.user.id, keywords, 5);
        
        // If no results, try the combined search query
        if (relevantItems.length === 0 && searchQuery) {
            relevantItems = await embeddingService.textSearch(req.user.id, searchQuery, 5);
        }
        
        // If still no results, try each keyword individually
        if (relevantItems.length === 0) {
            for (const keyword of keywords) {
                const items = await embeddingService.textSearch(req.user.id, keyword, 3);
                if (items.length > 0) {
                    relevantItems = items;
                    break;
                }
            }
        }
        
        console.log(`📚 Found ${relevantItems.length} relevant notes`);
        
        if (relevantItems.length === 0) {
            // Show what notes are available for debugging
            const allNotes = await Item.find({ user: req.user.id }).limit(5);
            console.log(`📊 Available notes: ${allNotes.map(n => n.title).join(', ')}`);
            
            return res.status(200).json({
                success: true,
                answer: `I couldn't find information about "${question.substring(0, 50)}" in your knowledge base.\n\n📚 Your current notes:\n${allNotes.map(n => `• ${n.title}`).join('\n')}\n\n💡 Tip: Make sure your note contains the keywords you're asking about.`,
                sources: [],
                aiAvailable: geminiService.isAIAvailable()
            });
        }
        
        // Format the answer
        let answer = `📚 I found ${relevantItems.length} relevant note(s) about "${keywords.slice(0, 3).join(', ')}":\n\n`;
        
        relevantItems.forEach((item, i) => {
            answer += `${i + 1}. **${item.title}**\n`;
            // Show a preview of the content
            const preview = item.content.substring(0, 300).replace(/\n/g, ' ');
            answer += `   ${preview}${item.content.length > 300 ? '...' : ''}\n\n`;
        });
        
        answer += `💡 Click on any note above to read the full content!`;
        
        res.status(200).json({
            success: true,
            answer: answer,
            sources: relevantItems.map(item => ({
                id: item._id,
                title: item.title
            })),
            relevantItems: relevantItems,
            aiAvailable: geminiService.isAIAvailable()
        });
    } catch (error) {
        console.error('Question answering error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to answer question',
            answer: "Sorry, I encountered an error. Please try again."
        });
    }
};

exports.getSuggestions = async (req, res) => {
    try {
        const { q } = req.query;
        res.status(200).json({ success: true, suggestions: [] });
    } catch (error) {
        res.status(200).json({ success: true, suggestions: [] });
    }
};

exports.generateTitle = async (req, res) => {
    res.status(200).json({ success: true, title: null });
};

exports.generateTags = async (req, res) => {
    res.status(200).json({ success: true, tags: [] });
};

exports.generateSummary = async (req, res) => {
    res.status(200).json({ success: true, summary: req.body.content?.substring(0, 200) || '' });
};