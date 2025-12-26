# 🌙 Infinite Bedtime Story Generator

A magical AI-powered system that generates personalized bedtime stories for children and delivers them as narrated audio via email.

## ✨ Features

- **Personalized Stories**: Each story features the child's name and their favorite topics
- **AI-Generated Content**: Uses OpenAI GPT-4 or Groq LLaMA for story generation
- **Professional Narration**: ElevenLabs text-to-speech for warm, gentle audio
- **Email Delivery**: Stories delivered directly to parents' inbox as MP3 attachments
- **Beautiful Web Interface**: Simple form for easy story requests
- **Production Ready**: Error handling, input validation, and clean architecture

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- API keys for:
  - OpenAI or Groq (story generation)
  - ElevenLabs (text-to-speech)
  - Gmail account with App Password (email delivery)

### Installation

1. **Clone and navigate to the project**
   ```bash
   cd bedtime-story-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Edit `.env` and add your API keys:
   ```env
   # Choose your LLM provider: 'openai' or 'groq'
   LLM_PROVIDER=openai
   
   # OpenAI Configuration
   OPENAI_API_KEY=sk-your-openai-key
   
   # ElevenLabs Configuration
   ELEVENLABS_API_KEY=your-elevenlabs-key
   ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM
   
   # Gmail SMTP (use App Password, not regular password)
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   EMAIL_FROM=your-email@gmail.com
   ```

4. **Start the server**
   ```bash
   npm start
   ```

5. **Open the web interface**
   
   Visit `http://localhost:3000` in your browser

## 📖 API Usage

### Generate Story Endpoint

```
POST /generate-story
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Leo",
  "topic1": "dinosaurs",
  "topic2": "space",
  "email": "parent@email.com"
}
```

**Success Response:**
```json
{
  "status": "success",
  "message": "Story sent successfully to parent@email.com"
}
```

**Error Response:**
```json
{
  "status": "error",
  "message": "Missing required fields. Please provide name, topic1, topic2, and email."
}
```

### Health Check

```
GET /health
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port (default: 3000) | No |
| `LLM_PROVIDER` | `openai` or `groq` | Yes |
| `OPENAI_API_KEY` | OpenAI API key | If using OpenAI |
| `OPENAI_MODEL` | Model name (default: gpt-4) | No |
| `GROQ_API_KEY` | Groq API key | If using Groq |
| `GROQ_MODEL` | Model name (default: llama-3.1-70b-versatile) | No |
| `ELEVENLABS_API_KEY` | ElevenLabs API key | Yes |
| `ELEVENLABS_VOICE_ID` | Voice ID for narration | No |
| `SMTP_HOST` | SMTP server (default: smtp.gmail.com) | No |
| `SMTP_PORT` | SMTP port (default: 587) | No |
| `SMTP_USER` | SMTP username/email | Yes |
| `SMTP_PASS` | SMTP password/app password | Yes |
| `EMAIL_FROM` | Sender email address | Yes |
| `TEMP_DIR` | Temporary file directory | No |

### Gmail App Password Setup

1. Enable 2-Factor Authentication on your Google account
2. Go to Google Account → Security → App passwords
3. Generate a new app password for "Mail"
4. Use this password in `SMTP_PASS`

### ElevenLabs Voice IDs

Recommended voices for bedtime stories:
- `21m00Tcm4TlvDq8ikWAM` - Rachel (warm, gentle)
- `EXAVITQu4vr4xnSDxMaL` - Bella (soft, friendly)
- `MF3mGyEYCl7XYWbV9V6O` - Elli (young, sweet)

## 📁 Project Structure

```
bedtime-story-ai/
├── .env                    # Environment variables
├── package.json            # Dependencies and scripts
├── server.js               # Express server entry point
├── routes/
│   └── generateStory.js    # API route handler
├── services/
│   ├── storyGenerator.js   # LLM integration (OpenAI/Groq)
│   ├── voiceGenerator.js   # ElevenLabs TTS integration
│   ├── mailer.js           # Email delivery service
│   └── workflow.js         # Orchestrates the pipeline
├── utils/
│   └── promptTemplates.js  # Story generation prompts
└── README.md               # This file
```

## 🔄 Workflow Pipeline

```
┌─────────────────┐
│  User Request   │
│  (name, topics) │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Story Generator │
│  (OpenAI/Groq)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Voice Generator │
│  (ElevenLabs)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Email Sender   │
│  (Nodemailer)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  📧 Email with  │
│  MP3 Attachment │
└─────────────────┘
```

## 🎯 Story Generation Guidelines

Stories are generated with these characteristics:
- **Length**: 700-900 words (~5-7 minutes read time)
- **Age Range**: 4-8 years old
- **Tone**: Gentle, warm, calming
- **Structure**: Cozy beginning → gentle adventure → peaceful ending
- **Safety**: No scary content, conflict, or anxiety-inducing elements
- **Personalization**: Child's name appears 5-6 times naturally

## 🧪 Testing

### Using cURL

```bash
curl -X POST http://localhost:3000/generate-story \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Emma",
    "topic1": "unicorns",
    "topic2": "rainbows",
    "email": "parent@example.com"
  }'
```

### Using the Web Interface

1. Open `http://localhost:3000`
2. Fill in the form
3. Click "Generate Magical Story"
4. Check email for the story!

## 🐛 Troubleshooting

### Common Issues

**"Failed to generate story"**
- Check your LLM API key is valid
- Verify `LLM_PROVIDER` matches your API key

**"Failed to generate audio"**
- Verify ElevenLabs API key
- Check voice ID is valid
- Ensure you have remaining characters in your ElevenLabs quota

**"Failed to send email"**
- Use Gmail App Password, not regular password
- Enable "Less secure app access" or use App Passwords
- Check SMTP credentials are correct

**"ENOENT: temp directory"**
- The temp directory is created automatically
- Check write permissions in the project folder

## 📄 License

MIT License - Feel free to use and modify for your needs.

## 💜 Made with Love

Creating magical bedtime moments, one story at a time. 🌙✨
