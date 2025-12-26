/**
 * Story Generation Route
 * Handles POST requests to generate and deliver bedtime stories
 */

const express = require('express');
const router = express.Router();
const workflow = require('../services/workflow');

/**
 * POST /generate-story
 * 
 * Request Body:
 * {
 *   "name": "Child's name",
 *   "topic1": "First favorite topic",
 *   "topic2": "Second favorite topic",
 *   "email": "parent@email.com"
 * }
 */
router.post('/', async (req, res) => {
    try {
        const { name, topic1, topic2, email } = req.body;

        // Validate required fields
        if (!name || !topic1 || !topic2 || !email) {
            return res.status(400).json({
                status: 'error',
                message: 'Missing required fields. Please provide name, topic1, topic2, and email.'
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid email format.'
            });
        }

        // Sanitize inputs
        const sanitizedInput = {
            name: name.trim().substring(0, 50),
            topic1: topic1.trim().substring(0, 50),
            topic2: topic2.trim().substring(0, 50),
            email: email.trim().toLowerCase()
        };

        console.log(`📖 Starting story generation for ${sanitizedInput.name}...`);

        // Execute the complete workflow
        const result = await workflow.executeStoryWorkflow(sanitizedInput);

        if (result.success) {
            console.log(`✅ Story successfully sent to ${sanitizedInput.email}`);
            return res.json({
                status: 'success',
                message: `Story sent successfully to ${sanitizedInput.email}`
            });
        } else {
            console.error(`❌ Workflow failed: ${result.error}`);
            return res.status(500).json({
                status: 'error',
                message: result.error || 'Failed to generate story'
            });
        }

    } catch (error) {
        console.error('Route Error:', error);
        return res.status(500).json({
            status: 'error',
            message: 'An unexpected error occurred while generating the story'
        });
    }
});

/**
 * GET /generate-story
 * Returns API documentation
 */
router.get('/', (req, res) => {
    res.json({
        endpoint: 'POST /generate-story',
        description: 'Generate a personalized bedtime story and send it as audio via email',
        requiredFields: {
            name: 'Child\'s name (string)',
            topic1: 'First favorite topic (string)',
            topic2: 'Second favorite topic (string)',
            email: 'Parent\'s email address (string)'
        },
        exampleRequest: {
            name: 'Leo',
            topic1: 'dinosaurs',
            topic2: 'space',
            email: 'parent@email.com'
        },
        exampleResponse: {
            status: 'success',
            message: 'Story sent successfully to parent@email.com'
        }
    });
});

module.exports = router;
