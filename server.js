/**
 * Infinite Bedtime Story Generator
 * Main Server Entry Point
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const generateStoryRoute = require('./routes/generateStory');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure temp directory exists (use /tmp for Vercel)
const tempDir = process.env.VERCEL ? '/tmp' : (process.env.TEMP_DIR || './temp');
if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
}

// Routes
app.use('/generate-story', generateStoryRoute);

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        service: 'Bedtime Story Generator',
        timestamp: new Date().toISOString()
    });
});

// Simple HTML form for testing
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>🌙 Bedtime Story Generator</title>
            <style>
                * { box-sizing: border-box; margin: 0; padding: 0; }
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
                    min-height: 100vh;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 20px;
                }
                .container {
                    background: rgba(255, 255, 255, 0.95);
                    border-radius: 20px;
                    padding: 40px;
                    max-width: 500px;
                    width: 100%;
                    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                }
                h1 {
                    text-align: center;
                    color: #1a1a2e;
                    margin-bottom: 10px;
                    font-size: 2rem;
                }
                .subtitle {
                    text-align: center;
                    color: #666;
                    margin-bottom: 30px;
                }
                .form-group {
                    margin-bottom: 20px;
                }
                label {
                    display: block;
                    margin-bottom: 8px;
                    color: #333;
                    font-weight: 600;
                }
                input {
                    width: 100%;
                    padding: 12px 16px;
                    border: 2px solid #e0e0e0;
                    border-radius: 10px;
                    font-size: 1rem;
                    transition: border-color 0.3s;
                }
                input:focus {
                    outline: none;
                    border-color: #6c5ce7;
                }
                button {
                    width: 100%;
                    padding: 14px;
                    background: linear-gradient(135deg, #6c5ce7 0%, #a55eea 100%);
                    color: white;
                    border: none;
                    border-radius: 10px;
                    font-size: 1.1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: transform 0.2s, box-shadow 0.2s;
                }
                button:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 10px 30px rgba(108, 92, 231, 0.4);
                }
                button:disabled {
                    background: #ccc;
                    cursor: not-allowed;
                    transform: none;
                    box-shadow: none;
                }
                .result {
                    margin-top: 20px;
                    padding: 15px;
                    border-radius: 10px;
                    display: none;
                }
                .result.success {
                    background: #d4edda;
                    color: #155724;
                    display: block;
                }
                .result.error {
                    background: #f8d7da;
                    color: #721c24;
                    display: block;
                }
                .stars {
                    text-align: center;
                    font-size: 2rem;
                    margin-bottom: 20px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="stars">🌟 🌙 ⭐</div>
                <h1>Bedtime Story Generator</h1>
                <p class="subtitle">Create magical personalized stories for your little ones</p>
                
                <form id="storyForm">
                    <div class="form-group">
                        <label for="name">👶 Child's Name</label>
                        <input type="text" id="name" name="name" placeholder="Enter child's name" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="topic1">🦕 First Favorite Topic</label>
                        <input type="text" id="topic1" name="topic1" placeholder="e.g., dinosaurs, unicorns, robots" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="topic2">🚀 Second Favorite Topic</label>
                        <input type="text" id="topic2" name="topic2" placeholder="e.g., space, ocean, forest" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="email">📧 Parent's Email</label>
                        <input type="email" id="email" name="email" placeholder="parent@email.com" required>
                    </div>
                    
                    <button type="submit" id="submitBtn">✨ Generate Magical Story</button>
                </form>
                
                <div id="result" class="result"></div>
            </div>

            <script>
                document.getElementById('storyForm').addEventListener('submit', async (e) => {
                    e.preventDefault();
                    
                    const btn = document.getElementById('submitBtn');
                    const result = document.getElementById('result');
                    
                    btn.disabled = true;
                    btn.textContent = '🌙 Creating your magical story...';
                    result.className = 'result';
                    result.style.display = 'none';
                    
                    const data = {
                        name: document.getElementById('name').value,
                        topic1: document.getElementById('topic1').value,
                        topic2: document.getElementById('topic2').value,
                        email: document.getElementById('email').value
                    };
                    
                    try {
                        const response = await fetch('/generate-story', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(data)
                        });
                        
                        const json = await response.json();
                        
                        if (json.status === 'success') {
                            result.className = 'result success';
                            result.innerHTML = '🎉 ' + json.message + '<br><br>Sweet dreams await!';
                        } else {
                            result.className = 'result error';
                            result.textContent = '❌ ' + (json.message || 'Something went wrong');
                        }
                    } catch (error) {
                        result.className = 'result error';
                        result.textContent = '❌ Failed to generate story. Please try again.';
                    }
                    
                    btn.disabled = false;
                    btn.textContent = '✨ Generate Magical Story';
                });
            </script>
        </body>
        </html>
    `);
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server Error:', err);
    res.status(500).json({
        status: 'error',
        message: 'Internal server error'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`
    🌙 ═══════════════════════════════════════════════════
    
       Bedtime Story Generator is running!
       
       🌐 Server: http://localhost:${PORT}
       📖 Generate Story: POST /generate-story
       💚 Health Check: GET /health
       
    ═══════════════════════════════════════════════════ 🌙
    `);
});

module.exports = app;
