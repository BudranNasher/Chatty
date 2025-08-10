from pydantic import BaseModel, EmailStr
from typing import Optional, List, TYPE_CHECKING
from datetime import datetime
from app.models import MessageType, AIService

if TYPE_CHECKING:
    pass

# User schemas
class UserBase(BaseModel):
    username: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class User(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class UserProfile(User):
    pass

# Token schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# Message schemas (defined before Chat to avoid forward reference)
class MessageBase(BaseModel):
    content: str
    message_type: MessageType = MessageType.TEXT

class MessageCreate(MessageBase):
    chat_id: int
    is_user_message: bool
    ai_service: Optional[AIService] = None
    file_path: Optional[str] = None

class Message(MessageBase):
    id: int
    chat_id: int
    is_user_message: bool
    ai_service: Optional[AIService] = None
    file_path: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

# Chat schemas
class ChatBase(BaseModel):
    title: str

class ChatCreate(ChatBase):
    pass

class Chat(ChatBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class ChatWithMessages(Chat):
    messages: List[Message] = []

# AI Service schemas
class AIRequest(BaseModel):
    message: str
    service: AIService
    chat_id: int

class AIResponse(BaseModel):
    response: str
    service: AIService
