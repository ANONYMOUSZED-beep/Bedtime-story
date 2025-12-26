/**
 * Story Generator Service
 * Generates personalized bedtime stories using OpenAI or Groq API
 */

const axios = require('axios');
const { getBedtimeStoryPrompt } = require('../utils/promptTemplates');

// API Configuration
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4';
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.1-70b-versatile';
const LLM_PROVIDER = process.env.LLM_PROVIDER || 'openai';

/**
 * Generate a bedtime story using the configured LLM provider
 * @param {Object} params - Story parameters
 * @param {string} params.name - Child's name
 * @param {string} params.topic1 - First topic
 * @param {string} params.topic2 - Second topic
 * @returns {Promise<string>} Generated story text
 */
async function generateStory({ name, topic1, topic2 }) {
    console.log(`🤖 Generating story using ${LLM_PROVIDER.toUpperCase()}...`);
    
    const prompt = getBedtimeStoryPrompt(name, topic1, topic2);
    
    if (LLM_PROVIDER === 'groq') {
        return await generateWithGroq(prompt);
    } else {
        return await generateWithOpenAI(prompt);
    }
}

/**
 * Generate story using OpenAI API
 * @param {string} prompt - The story prompt
 * @returns {Promise<string>} Generated story
 */
async function generateWithOpenAI(prompt) {
    try {
        const response = await axios.post(
            'https://api.openai.com/v1/chat/completions',
            {
                model: OPENAI_MODEL,
                messages: [
                    {
                        role: 'system',
                        content: 'You are a gentle, warm bedtime storyteller who creates magical, calming stories for children. Your stories are always safe, positive, and end peacefully.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 2500,
                temperature: 0.8,
                presence_penalty: 0.3,
                frequency_penalty: 0.3
            },
            {
                headers: {
                    'Authorization': `Bearer ${OPENAI_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                timeout: 60000
            }
        );

        const story = response.data.choices[0].message.content;
        console.log(`✅ Story generated successfully (${story.length} characters)`);
        return story;

    } catch (error) {
        console.error('OpenAI API Error:', error.response?.data || error.message);
        throw new Error(`Failed to generate story with OpenAI: ${error.message}`);
    }
}

/**
 * Generate story using Groq API
 * @param {string} prompt - The story prompt
 * @returns {Promise<string>} Generated story
 */
async function generateWithGroq(prompt) {
    try {
        const response = await axios.post(
            'https://api.groq.com/openai/v1/chat/completions',
            {
                model: GROQ_MODEL,
                messages: [
                    {
                        role: 'system',
                        content: 'You are a gentle, warm bedtime storyteller who creates magical, calming stories for children. Your stories are always safe, positive, and end peacefully.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 2500,
                temperature: 0.8
            },
            {
                headers: {
                    'Authorization': `Bearer ${GROQ_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                timeout: 60000
            }
        );

        const story = response.data.choices[0].message.content;
        console.log(`✅ Story generated successfully (${story.length} characters)`);
        return story;

    } catch (error) {
        console.error('Groq API Error:', error.response?.data || error.message);
        throw new Error(`Failed to generate story with Groq: ${error.message}`);
    }
}

/**
 * Estimate the reading time of a story
 * @param {string} story - The story text
 * @returns {number} Estimated reading time in minutes
 */
function estimateReadingTime(story) {
    const wordsPerMinute = 150; // Slow, bedtime pace
    const wordCount = story.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute);
}

module.exports = {
    generateStory,
    estimateReadingTime
};
