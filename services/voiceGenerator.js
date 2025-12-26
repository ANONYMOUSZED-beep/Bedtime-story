/**
 * Voice Generator Service
 * Converts text to speech using Google TTS (Free, no API key required)
 */

const googleTTS = require('google-tts-api');
const fs = require('fs');
const path = require('path');
const https = require('https');
const { v4: uuidv4 } = require('uuid');

// Use /tmp for serverless environments (Vercel, AWS Lambda)
const TEMP_DIR = process.env.VERCEL ? '/tmp' : (process.env.TEMP_DIR || './temp');

/**
 * Convert story text to speech and save as MP3
 * @param {string} storyText - The story to convert
 * @param {string} childName - Child's name for the filename
 * @returns {Promise<string>} Path to the generated MP3 file
 */
async function generateVoice(storyText, childName) {
    console.log('🎙️ Converting story to audio using Google TTS...');

    // Ensure temp directory exists
    if (!fs.existsSync(TEMP_DIR)) {
        fs.mkdirSync(TEMP_DIR, { recursive: true });
    }

    // Generate unique filename
    const sanitizedName = childName.replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `bedtime_story_${sanitizedName}_${uuidv4().substring(0, 8)}.mp3`;
    const filePath = path.join(TEMP_DIR, filename);

    try {
        // Preprocess text for better TTS
        const processedText = preprocessTextForSpeech(storyText);
        
        // Google TTS has a limit of 200 characters per request
        // So we need to split the text and combine audio
        const audioUrls = await googleTTS.getAllAudioUrls(processedText, {
            lang: 'en',
            slow: true, // Slower pace for bedtime story
            host: 'https://translate.google.com',
        });

        console.log(`   📝 Processing ${audioUrls.length} audio segments...`);

        // Download and combine all audio segments
        const audioBuffers = [];
        
        for (let i = 0; i < audioUrls.length; i++) {
            const buffer = await downloadAudio(audioUrls[i].url);
            audioBuffers.push(buffer);
            
            // Progress indicator
            if ((i + 1) % 10 === 0 || i === audioUrls.length - 1) {
                console.log(`   🔊 Downloaded ${i + 1}/${audioUrls.length} segments`);
            }
        }

        // Combine all buffers
        const combinedBuffer = Buffer.concat(audioBuffers);
        
        // Save the combined audio
        fs.writeFileSync(filePath, combinedBuffer);
        
        const fileSizeKB = Math.round(fs.statSync(filePath).size / 1024);
        console.log(`✅ Audio generated successfully: ${filename} (${fileSizeKB} KB)`);

        return filePath;

    } catch (error) {
        console.error('Google TTS Error:', error.message);
        
        // Clean up partial file if exists
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        
        throw new Error(`Failed to generate audio: ${error.message}`);
    }
}

/**
 * Download audio from URL
 * @param {string} url - Audio URL
 * @returns {Promise<Buffer>} Audio buffer
 */
function downloadAudio(url) {
    return new Promise((resolve, reject) => {
        https.get(url, (response) => {
            const chunks = [];
            response.on('data', chunk => chunks.push(chunk));
            response.on('end', () => resolve(Buffer.concat(chunks)));
            response.on('error', reject);
        }).on('error', reject);
    });
}

/**
 * Preprocess text for better TTS output
 * @param {string} text - Raw story text
 * @returns {string} Processed text
 */
function preprocessTextForSpeech(text) {
    let processed = text;

    // Remove excessive punctuation that might cause issues
    processed = processed.replace(/\.{4,}/g, '...');
    
    // Clean up whitespace
    processed = processed.replace(/\s+/g, ' ').trim();
    
    // Remove any markdown formatting
    processed = processed.replace(/[*_#]/g, '');

    return processed;
}

/**
 * Clean up a temporary audio file
 * @param {string} filePath - Path to the file to delete
 */
function cleanupAudioFile(filePath) {
    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log(`🧹 Cleaned up temporary file: ${path.basename(filePath)}`);
        }
    } catch (error) {
        console.error(`Warning: Failed to cleanup file ${filePath}:`, error.message);
    }
}

module.exports = {
    generateVoice,
    cleanupAudioFile
};
