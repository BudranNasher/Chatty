# Chatty Backend API

A FastAPI backend for a chat application with multiple AI services support.

## Features

- JWT Authentication (registration/login)
- Text, audio, and image message support
- Arabic AI chat integration
- Audio transcription via Tarjama FastScribe
- Image description capabilities
- PostgreSQL database with SQLAlchemy ORM
- File upload handling
- Chat history management

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your actual values
```

3. Set up PostgreSQL database:
```bash
# Create database
createdb chatty_db

# Run migrations
alembic upgrade head
```

4. Start the server:
```bash
python main.py
# or
uvicorn main:app --reload
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Users
- `GET /api/users/profile` - Get user profile
- `GET /api/users/chats` - Get user's chats

### Chat
- `POST /api/chat/` - Create new chat
- `GET /api/chat/` - Get all user chats
- `GET /api/chat/{chat_id}` - Get specific chat with messages
- `DELETE /api/chat/{chat_id}` - Delete chat
- `POST /api/chat/{chat_id}/messages/text` - Send text message
- `POST /api/chat/{chat_id}/messages/audio` - Send audio message
- `POST /api/chat/{chat_id}/messages/image` - Send image message
- `GET /api/chat/{chat_id}/messages` - Get chat messages

## Environment Variables

```
DATABASE_URL=postgresql://username:password@localhost:5432/chatty_db
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
ARABIC_AI_API_KEY=your-arabic-ai-api-key
TARJAMA_API_KEY=your-tarjama-api-key
```

## API Services Used

1. **Chat**: https://agent-api.arabic.ai/v1/chat-messages
2. **Voice Transcription**: https://fastscribe.tarjama.com/api/asr/
3. **Image Description**: http://54.157.54.10:5000/generate (optional feature)
