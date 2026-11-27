const { GoogleGenAI } = require('@google/genai');

class GeminiService {
    constructor() {
        this.client = null;
        this.isAvailable = false;
        this.init();
    }

    init() {
        try {
            const apiKey = process.env.GEMINI_API_KEY;
            if (apiKey && apiKey !== 'your_gemini_api_key_here' && apiKey.length > 10) {
                // NEW: Using the updated client library
                this.client = new GoogleGenAI({ apiKey: apiKey });
                this.isAvailable = true;
                console.log('✅ Google Gemini API initialized successfully (v1alpha)');
                console.log('   Available models: gemini-3.5-flash, gemini-3.1-pro, gemini-3.1-flash-lite');
            } else {
                console.log('⚠️ Gemini API key not configured');
                console.log('   Get your free key at: https://aistudio.google.com/');
            }
        } catch (error) {
            console.error('❌ Failed to initialize Gemini:', error.message);
            this.isAvailable = false;
        }
    }

    async generateAnswer(question, contextItems) {
        if (!this.isAvailable) {
            return this.getFallbackAnswer(question, contextItems);
        }

        try {
            const context = contextItems.map((item, index) => {
                return `[Source ${index + 1}] Title: ${item.title}\nContent: ${item.content.substring(0, 800)}`;
            }).join('\n\n');

            const prompt = `You are a helpful AI assistant. Based ONLY on the following notes, answer the question.

Context from user's notes:
${context}

Question: ${question}

Instructions:
1. Answer based ONLY on the context above
2. If answer not found, say "I couldn't find that in your notes"
3. Be concise (2-3 sentences)
4. Cite which source you're using
5. Be friendly and helpful

Answer:`;

            // NEW API METHOD - using models.generateContent
            const response = await this.client.models.generateContent({
                model: 'gemini-3.5-flash',  // Latest free model from docs
                contents: prompt
            });

            const answer = response.text;
            console.log('🤖 Gemini answered:', question.substring(0, 40));
            return answer;
        } catch (error) {
            console.error('Gemini API error:', error.message);
            return this.getFallbackAnswer(question, contextItems);
        }
    }

    async generateSuggestions(query) {
        if (!this.isAvailable || query.length < 3) {
            return [];
        }

        try {
            const prompt = `Generate 5 search suggestions for: "${query}". Return only comma-separated, no numbers.`;

            const response = await this.client.models.generateContent({
                model: 'gemini-3.5-flash',
                contents: prompt
            });

            const suggestions = response.text.split(',').map(s => s.trim());
            return suggestions.slice(0, 5);
        } catch (error) {
            console.error('Suggestion error:', error.message);
            return [];
        }
    }

    async generateTitle(content) {
        if (!this.isAvailable || !content || content.length < 10) {
            return null;
        }

        try {
            const prompt = `Generate a short title (max 8 words) for: "${content.substring(0, 300)}". Return only the title.`;

            const response = await this.client.models.generateContent({
                model: 'gemini-3.5-flash',
                contents: prompt
            });

            return response.text.trim();
        } catch (error) {
            console.error('Title generation error:', error.message);
            return null;
        }
    }

    async generateTags(content) {
        if (!this.isAvailable || !content || content.length < 20) {
            return [];
        }

        try {
            const prompt = `Generate 3-5 relevant tags for this content. Return comma-separated, lowercase, no hashtags: "${content.substring(0, 300)}"`;

            const response = await this.client.models.generateContent({
                model: 'gemini-3.5-flash',
                contents: prompt
            });

            const tags = response.text.split(',').map(t => t.trim().toLowerCase());
            return tags.slice(0, 5);
        } catch (error) {
            console.error('Tag generation error:', error.message);
            return [];
        }
    }

    async generateSummary(content) {
        if (!this.isAvailable || !content || content.length < 50) {
            return content.substring(0, 200);
        }

        try {
            const prompt = `Summarize in 2 sentences: "${content.substring(0, 800)}"`;

            const response = await this.client.models.generateContent({
                model: 'gemini-3.5-flash',
                contents: prompt
            });

            return response.text.trim();
        } catch (error) {
            console.error('Summary generation error:', error.message);
            return content.substring(0, 200);
        }
    }

    getFallbackAnswer(question, contextItems) {
        if (contextItems.length === 0) {
            return "I couldn't find any relevant information in your knowledge base. Try adding some notes first! 📝";
        }
        
        let answer = `📚 I found ${contextItems.length} relevant note(s) in your knowledge base:\n\n`;
        contextItems.forEach((item, i) => {
            answer += `${i + 1}. **${item.title}**\n`;
            answer += `   📖 ${item.content.substring(0, 200)}${item.content.length > 200 ? '...' : ''}\n\n`;
        });
        answer += `💡 Click on any note above to read the full content!`;
        return answer;
    }

    isAIAvailable() {
        return this.isAvailable;
    }
}

module.exports = new GeminiService();