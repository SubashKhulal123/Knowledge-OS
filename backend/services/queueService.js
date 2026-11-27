// Simple queue service (no Redis required)
console.log('✅ Using simple queue (embeddings disabled for Gemini)');

const addEmbeddingJob = async (itemId, title, content) => {
    // No embedding needed for Gemini
    console.log(`📝 Note saved: ${title.substring(0, 30)}`);
    return;
};

module.exports = { addEmbeddingJob };