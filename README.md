# 🚀 Chatty - Multi-Modal AI Chat Application

A modern, full-stack chat application that supports text, audio, and image interactions with multiple AI services. Built with Next.js, FastAPI, and PostgreSQL.

![Chatty Demo](https://img.shields.io/badge/Status-In%20Development-yellow)
![License](https://img.shields.io/badge/License-MIT-blue)
![Python](https://img.shields.io/badge/Python-3.8+-green)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)

## ✨ Features

### 🔐 **Authentication**
- User registration and login with JWT tokens
- Secure password hashing with bcrypt
- Protected routes and session management

### 💬 **Multi-Modal Messaging**
- **Text Messages**: Real-time text conversations
- **Voice Messages**: Record audio and get automatic transcription
- **Image Messages**: Upload images with AI-powered descriptions
- **File Storage**: Secure file upload and management

### 🤖 **AI Integration**
- **Arabic AI**: Primary chat responses via Arabic.ai API
- **Voice Transcription**: Tarjama FastScribe API for audio-to-text
- **Image Description**: Custom image analysis API
- **Multiple AI Services**: Support for OpenAI, Anthropic, Google, and Arabic AI

### 🎨 **Modern UI/UX**
- Sleek black design with yellow accents
- Responsive layout for all devices
- Real-time message updates
- Audio recording with visual feedback
- Drag-and-drop file uploads

## 🏗️ Architecture

### **Backend** (FastAPI + Python)
```
backend/
├── app/
│   ├── routers/          # API endpoints
│   ├── models.py         # Database models
│   ├── schemas.py        # Pydantic schemas
│   ├── auth.py          # Authentication logic
│   ├── ai_services.py   # AI API integrations
│   └── config.py        # Configuration settings
├── alembic/             # Database migrations
├── uploads/             # File storage
└── requirements.txt     # Python dependencies
```

### **Frontend** (Next.js + React + TypeScript)
```
frontend/
├── src/
│   ├── components/      # React components
│   ├── contexts/        # State management
│   ├── pages/          # Route components
│   ├── utils/          # API client & helpers
│   └── styles/         # Tailwind CSS
└── package.json        # Node.js dependencies
```

### **Database** (PostgreSQL)
- **Users**: Authentication and user profiles
- **Chats**: Conversation containers
- **Messages**: Multi-modal message storage with metadata

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ and npm/yarn
- **Python** 3.8+ and pip
- **PostgreSQL** 12+
- **Git**

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/chatty.git
cd chatty
```

### 2. Database Setup
```bash
# Create PostgreSQL database
sudo -u postgres createdb chatty_db
sudo -u postgres createuser chatty_user --createdb
sudo -u postgres psql -c "ALTER USER chatty_user WITH PASSWORD 'chatty123';"

# Apply schema
sudo -u postgres psql -d chatty_db -f schema.sql
```

### 3. Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create environment file
cp .env.example .env
# Edit .env with your configuration

# Run database migrations
alembic upgrade head

# Start backend server
python start.py
```

### 4. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install
# or
yarn install

# Start development server
npm run dev
# or
yarn dev
```

### 5. Access Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

## ⚙️ Configuration

### Environment Variables

#### Backend (`.env`)
```bash
# Database
DATABASE_URL=postgresql://chatty_user:chatty123@localhost:5432/chatty_db

# JWT Authentication
SECRET_KEY=your-super-secret-jwt-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# AI API Keys
ARABIC_AI_API_KEY=your-arabic-ai-api-key
TARJAMA_API_KEY=your-tarjama-api-key

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760  # 10MB
```

#### Frontend
The frontend automatically connects to the backend at `http://127.0.0.1:8000/api`.

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Chat Management
- `GET /api/chat/` - List user chats
- `POST /api/chat/` - Create new chat
- `GET /api/chat/{id}` - Get chat with messages
- `DELETE /api/chat/{id}` - Delete chat

### Messages
- `POST /api/chat/{id}/messages/text` - Send text message
- `POST /api/chat/{id}/messages/audio` - Send audio message
- `POST /api/chat/{id}/messages/image` - Send image message

## 🤖 AI Services Integration

### Arabic AI Chat
```python
# Endpoint: https://agent-api.arabic.ai/v1/chat-messages
# Headers: Authorization: Bearer {API_KEY}
# Payload: {"question": "user_message"}
```

### Tarjama Voice Transcription
```python
# Endpoint: https://fastscribe.tarjama.com/api/asr/
# Headers: Authorization: Bearer {API_KEY}
# Files: audio file upload
```

### Image Description API
```bash
curl -X POST 'http://54.157.54.10:5000/generate' \
  -F 'file=@image.png' \
  -F 'prompt=describe the image'
```

## 🛠️ Development

### Backend Development
```bash
# Install development dependencies
pip install -r requirements-dev.txt

# Run with auto-reload
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Database migrations
alembic revision --autogenerate -m "Description"
alembic upgrade head

# Run tests
pytest
```

### Frontend Development
```bash
# Install dependencies
npm install

# Development server with hot reload
npm run dev

# Build for production
npm run build

# Run production server
npm run start

# Lint code
npm run lint
```

## 📁 Project Structure

```
chatty/
├── README.md                 # This file
├── schema.sql               # Database schema
├── .gitignore              # Git ignore rules
│
├── backend/                # FastAPI backend
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py         # FastAPI app
│   │   ├── config.py       # Configuration
│   │   ├── auth.py         # Authentication
│   │   ├── models.py       # SQLAlchemy models
│   │   ├── schemas.py      # Pydantic schemas
│   │   ├── ai_services.py  # AI integrations
│   │   └── routers/
│   │       ├── auth.py     # Auth endpoints
│   │       └── chat.py     # Chat endpoints
│   ├── alembic/            # Database migrations
│   ├── uploads/            # File uploads
│   ├── requirements.txt    # Python dependencies
│   ├── start.py           # Server startup
│   └── .env.example       # Environment template
│
└── frontend/              # Next.js frontend
    ├── src/
    │   ├── components/    # React components
    │   │   ├── ChatArea.tsx
    │   │   ├── ChatInput.tsx
    │   │   ├── ChatSidebar.tsx
    │   │   └── Navbar.tsx
    │   ├── contexts/      # React contexts
    │   │   ├── AuthContext.tsx
    │   │   └── ChatContext.tsx
    │   ├── pages/         # Route components
    │   │   ├── Chat.tsx
    │   │   ├── Login.tsx
    │   │   └── Register.tsx
    │   ├── utils/         # Utilities
    │   │   └── api.ts     # API client
    │   └── styles/        # CSS styles
    ├── public/            # Static assets
    ├── package.json       # Node.js dependencies
    └── tailwind.config.js # Tailwind CSS config
```

## 🚨 Troubleshooting

### Common Issues

#### **Database Connection Error**
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Restart PostgreSQL
sudo systemctl restart postgresql

# Check database exists
sudo -u postgres psql -l | grep chatty_db
```

#### **NPM Install Issues (WSL)**
```bash
# Use yarn instead of npm
npm install -g yarn
yarn install

# Or fix npm path issues
export PATH="/usr/local/bin:/usr/bin:/bin:$PATH"
npm install
```

#### **CORS Errors**
- Ensure backend CORS settings include frontend URL
- Check if both servers are running on correct ports
- Try using `127.0.0.1` instead of `localhost`

#### **Audio Recording Not Working**
- Check browser microphone permissions
- Ensure HTTPS for production (required for MediaRecorder)
- Check console for MediaRecorder errors

### Logs and Debugging

#### Backend Logs
```bash
# Check FastAPI logs
tail -f backend/logs/app.log

# Enable debug mode
export DEBUG=1
python start.py
```

#### Frontend Logs
```bash
# Check browser console for errors
# Enable verbose logging in components
```

### Development Guidelines
- Follow **PEP 8** for Python code
- Use **TypeScript** for all frontend code
- Write **tests** for new features
- Update **documentation** for API changes
- Use **conventional commits** for commit messages

## 📋 TODO

- [ ] **Streaming AI Responses**: Real-time response streaming
- [ ] **Message Search**: Full-text search across conversations
- [ ] **File Sharing**: Support for document uploads
- [ ] **Group Chats**: Multi-user conversations
- [ ] **Push Notifications**: Real-time notifications
- [ ] **Dark/Light Theme**: Theme switching
- [ ] **Mobile App**: React Native implementation
- [ ] **Docker**: Containerization for easy deployment
- [ ] **Tests**: Unit and integration testing
- [ ] **CI/CD**: GitHub Actions workflow

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Arabic AI** for chat responses
- **Tarjama** for voice transcription
- **FastAPI** for the amazing backend framework
- **Next.js** for the powerful frontend framework
- **Tailwind CSS** for beautiful styling
If you have questions or need he
Made with ❤️ by the Chatty team
