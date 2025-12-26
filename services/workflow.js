/**
 * Workflow Service
 * Orchestrates the complete story generation pipeline
 */

const storyGenerator = require('./storyGenerator');
const voiceGenerator = require('./voiceGenerator');
const mailer = require('./mailer');

/**
 * Execute the complete bedtime story workflow
 * 
 * Pipeline:
 * 1. Generate personalized story text using LLM
 * 2. Convert story to audio using ElevenLabs TTS
 * 3. Send email with audio attachment
 * 4. Cleanup temporary files
 * 
 * @param {Object} input - Workflow input parameters
 * @param {string} input.name - Child's name
 * @param {string} input.topic1 - First topic
 * @param {string} input.topic2 - Second topic
 * @param {string} input.email - Parent's email address
 * @returns {Promise<Object>} Workflow result
 */
async function executeStoryWorkflow({ name, topic1, topic2, email }) {
    console.log('\n' + '═'.repeat(50));
    console.log('🌙 BEDTIME STORY WORKFLOW STARTED');
    console.log('═'.repeat(50));
    console.log(`📝 Child: ${name}`);
    console.log(`🎯 Topics: ${topic1}, ${topic2}`);
    console.log(`📧 Email: ${email}`);
    console.log('═'.repeat(50) + '\n');

    let audioPath = null;

    try {
        // Step 1: Generate the story
        console.log('📖 Step 1/3: Generating story...');
        const storyText = await storyGenerator.generateStory({
            name,
            topic1,
            topic2
        });

        // Log story stats
        const readingTime = storyGenerator.estimateReadingTime(storyText);
        const wordCount = storyText.split(/\s+/).length;
        console.log(`   📊 Story stats: ${wordCount} words, ~${readingTime} min read time\n`);

        // Step 2: Convert to audio
        console.log('🎙️ Step 2/3: Converting to audio...');
        audioPath = await voiceGenerator.generateVoice(storyText, name);
        console.log(`   📁 Audio saved to: ${audioPath}\n`);

        // Step 3: Send email
        console.log('📧 Step 3/3: Sending email...');
        const emailResult = await mailer.sendStoryEmail({
            to: email,
            childName: name,
            audioPath: audioPath,
            storyText: storyText
        });
        console.log(`   ✉️ Message ID: ${emailResult.messageId}\n`);

        // Workflow complete
        console.log('═'.repeat(50));
        console.log('✅ WORKFLOW COMPLETED SUCCESSFULLY');
        console.log('═'.repeat(50) + '\n');

        return {
            success: true,
            data: {
                childName: name,
                topics: [topic1, topic2],
                email: email,
                wordCount: wordCount,
                estimatedDuration: `${readingTime} minutes`
            }
        };

    } catch (error) {
        console.error('\n' + '═'.repeat(50));
        console.error('❌ WORKFLOW FAILED');
        console.error('═'.repeat(50));
        console.error(`Error: ${error.message}`);
        console.error('═'.repeat(50) + '\n');

        return {
            success: false,
            error: error.message
        };

    } finally {
        // Cleanup: Remove temporary audio file
        if (audioPath) {
            // Small delay to ensure email attachment is sent
            setTimeout(() => {
                voiceGenerator.cleanupAudioFile(audioPath);
            }, 5000);
        }
    }
}

/**
 * Execute workflow with retry logic
 * @param {Object} input - Workflow input
 * @param {number} maxRetries - Maximum retry attempts
 * @returns {Promise<Object>} Workflow result
 */
async function executeWithRetry(input, maxRetries = 2) {
    let lastError = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`🔄 Attempt ${attempt}/${maxRetries}...`);
            const result = await executeStoryWorkflow(input);
            
            if (result.success) {
                return result;
            }
            
            lastError = result.error;
            
            if (attempt < maxRetries) {
                console.log(`⏳ Waiting before retry...`);
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
            
        } catch (error) {
            lastError = error.message;
            
            if (attempt < maxRetries) {
                console.log(`⏳ Waiting before retry...`);
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
        }
    }
    
    return {
        success: false,
        error: `Failed after ${maxRetries} attempts: ${lastError}`
    };
}

/**
 * Validate workflow input
 * @param {Object} input - Input to validate
 * @returns {Object} Validation result
 */
function validateInput(input) {
    const errors = [];
    
    if (!input.name || typeof input.name !== 'string') {
        errors.push('Invalid or missing name');
    }
    
    if (!input.topic1 || typeof input.topic1 !== 'string') {
        errors.push('Invalid or missing topic1');
    }
    
    if (!input.topic2 || typeof input.topic2 !== 'string') {
        errors.push('Invalid or missing topic2');
    }
    
    if (!input.email || typeof input.email !== 'string') {
        errors.push('Invalid or missing email');
    } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(input.email)) {
            errors.push('Invalid email format');
        }
    }
    
    return {
        valid: errors.length === 0,
        errors: errors
    };
}

module.exports = {
    executeStoryWorkflow,
    executeWithRetry,
    validateInput
};
