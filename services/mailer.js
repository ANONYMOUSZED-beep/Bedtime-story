/**
 * Mailer Service
 * Handles email delivery using Nodemailer with Gmail SMTP
 */

const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');

// SMTP Configuration
const SMTP_CONFIG = {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false, // Use TLS
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
};

const EMAIL_FROM = process.env.EMAIL_FROM || process.env.SMTP_USER;

// Create reusable transporter
let transporter = null;

/**
 * Initialize the email transporter
 * @returns {Object} Nodemailer transporter
 */
function getTransporter() {
    if (!transporter) {
        transporter = nodemailer.createTransport(SMTP_CONFIG);
    }
    return transporter;
}

/**
 * Send an email with the bedtime story audio attachment
 * @param {Object} params - Email parameters
 * @param {string} params.to - Recipient email address
 * @param {string} params.childName - Child's name for personalization
 * @param {string} params.audioPath - Path to the MP3 file
 * @param {string} params.storyText - The story text (optional, for email body preview)
 * @returns {Promise<Object>} Email send result
 */
async function sendStoryEmail({ to, childName, audioPath, storyText }) {
    console.log(`📧 Sending story email to ${to}...`);

    const transport = getTransporter();

    // Verify the audio file exists
    if (!fs.existsSync(audioPath)) {
        throw new Error('Audio file not found');
    }

    // Create a short preview of the story (first 200 characters)
    const storyPreview = storyText 
        ? storyText.substring(0, 200).trim() + '...'
        : '';

    // Email content
    const mailOptions = {
        from: {
            name: '🌙 Bedtime Story Generator',
            address: EMAIL_FROM
        },
        to: to,
        subject: `🌙 A Bedtime Story for ${childName}`,
        html: generateEmailHTML(childName, storyPreview),
        text: generateEmailText(childName, storyPreview),
        attachments: [
            {
                filename: `Bedtime_Story_for_${childName.replace(/\s+/g, '_')}.mp3`,
                path: audioPath,
                contentType: 'audio/mpeg'
            }
        ]
    };

    try {
        const result = await transport.sendMail(mailOptions);
        console.log(`✅ Email sent successfully to ${to}`);
        return {
            success: true,
            messageId: result.messageId
        };
    } catch (error) {
        console.error('Email Error:', error.message);
        throw new Error(`Failed to send email: ${error.message}`);
    }
}

/**
 * Generate HTML email content
 * @param {string} childName - Child's name
 * @param {string} storyPreview - Preview of the story
 * @returns {string} HTML email content
 */
function generateEmailHTML(childName, storyPreview) {
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Arial, sans-serif; background-color: #f5f5f5;">
        <div style="max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); border-radius: 20px; overflow: hidden;">
            
            <!-- Header -->
            <div style="text-align: center; padding: 40px 20px; background: rgba(255,255,255,0.1);">
                <div style="font-size: 60px; margin-bottom: 10px;">🌙 ✨ 🌟</div>
                <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">
                    A Magical Bedtime Story
                </h1>
                <p style="color: #b8c5d6; margin: 10px 0 0 0; font-size: 18px;">
                    for ${childName}
                </p>
            </div>
            
            <!-- Content -->
            <div style="background: #ffffff; padding: 40px 30px; margin: 20px; border-radius: 15px;">
                <p style="color: #333; font-size: 16px; line-height: 1.8; margin: 0 0 20px 0;">
                    Hello! 👋
                </p>
                <p style="color: #333; font-size: 16px; line-height: 1.8; margin: 0 0 20px 0;">
                    A special bedtime story has been created just for <strong>${childName}</strong>! 
                    We've attached a magical audio story that's perfect for sleepy time. 🌙
                </p>
                
                ${storyPreview ? `
                <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; border-left: 4px solid #6c5ce7; margin: 20px 0;">
                    <p style="color: #666; font-size: 14px; font-style: italic; margin: 0; line-height: 1.6;">
                        "${storyPreview}"
                    </p>
                </div>
                ` : ''}
                
                <div style="background: linear-gradient(135deg, #6c5ce7 0%, #a55eea 100%); padding: 20px; border-radius: 10px; text-align: center; margin: 30px 0;">
                    <p style="color: #ffffff; font-size: 16px; margin: 0;">
                        🎧 <strong>Play the attached MP3 file</strong> to hear the story!
                    </p>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.8; margin: 20px 0 0 0;">
                    Sweet dreams and happy listening! 💤
                </p>
            </div>
            
            <!-- Footer -->
            <div style="text-align: center; padding: 20px; color: #b8c5d6;">
                <p style="margin: 0; font-size: 14px;">
                    Made with 💜 by Bedtime Story Generator
                </p>
                <p style="margin: 10px 0 0 0; font-size: 12px; color: #8892a0;">
                    Creating magical moments, one story at a time
                </p>
            </div>
            
        </div>
    </body>
    </html>
    `;
}

/**
 * Generate plain text email content
 * @param {string} childName - Child's name
 * @param {string} storyPreview - Preview of the story
 * @returns {string} Plain text email content
 */
function generateEmailText(childName, storyPreview) {
    return `
🌙 A Magical Bedtime Story for ${childName} 🌙

Hello!

A special bedtime story has been created just for ${childName}!
We've attached a magical audio story that's perfect for sleepy time.

${storyPreview ? `Story Preview:\n"${storyPreview}"\n` : ''}

🎧 Play the attached MP3 file to hear the story!

Sweet dreams and happy listening! 💤

---
Made with 💜 by Bedtime Story Generator
Creating magical moments, one story at a time
    `.trim();
}

/**
 * Verify SMTP connection
 * @returns {Promise<boolean>} Connection status
 */
async function verifyConnection() {
    try {
        const transport = getTransporter();
        await transport.verify();
        console.log('✅ SMTP connection verified');
        return true;
    } catch (error) {
        console.error('❌ SMTP connection failed:', error.message);
        return false;
    }
}

module.exports = {
    sendStoryEmail,
    verifyConnection
};
