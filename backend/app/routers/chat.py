from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session, joinedload
from typing import List
import uuid
from pathlib import Path
from app.database import get_db
from app.models import User, Chat, Message, MessageType, AIService
from app.schemas import (
    ChatCreate, Chat as ChatSchema, ChatWithMessages,
    MessageCreate, Message as MessageSchema,
    AIRequest, AIResponse
)
from app.auth import get_current_active_user
from app.ai_services import get_chat_response, transcribe_audio, describe_image

router = APIRouter()

# Create uploads directory if it doesn't exist
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

@router.post("/", response_model=ChatSchema)
async def create_chat(
    chat: ChatCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Create a new chat."""
    db_chat = Chat(
        title=chat.title,
        user_id=current_user.id
    )
    db.add(db_chat)
    db.commit()
    db.refresh(db_chat)
    return db_chat

@router.get("/", response_model=List[ChatSchema])
async def get_chats(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get all chats for the current user."""
    chats = db.query(Chat).filter(Chat.user_id == current_user.id).order_by(Chat.updated_at.desc()).all()
    return chats

@router.get("/{chat_id}", response_model=ChatWithMessages)
async def get_chat(
    chat_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get a specific chat with all its messages."""
    chat = db.query(Chat).options(
        joinedload(Chat.messages)
    ).filter(
        Chat.id == chat_id,
        Chat.user_id == current_user.id
    ).first()
    
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found"
        )
    
    return chat

@router.delete("/{chat_id}")
async def delete_chat(
    chat_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Delete a chat and all its messages."""
    chat = db.query(Chat).filter(
        Chat.id == chat_id,
        Chat.user_id == current_user.id
    ).first()
    
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found"
        )
    
    db.delete(chat)
    db.commit()
    return {"message": "Chat deleted successfully"}

@router.post("/{chat_id}/messages/text", response_model=List[MessageSchema])
async def send_text_message(
    chat_id: int,
    content: str = Form(...),
    ai_service: AIService = Form(AIService.ARABIC_AI),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Send a text message and get AI response."""
    # Verify chat belongs to user
    chat = db.query(Chat).filter(
        Chat.id == chat_id,
        Chat.user_id == current_user.id
    ).first()
    
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found"
        )
    
    # Create user message
    user_message = Message(
        chat_id=chat_id,
        content=content,
        message_type=MessageType.TEXT,
        is_user_message=True
    )
    db.add(user_message)
    db.commit()
    db.refresh(user_message)
    
    try:
        # Get AI response
        ai_response_text = await get_chat_response(content)
        
        # Save AI response as message
        ai_message = Message(
            chat_id=chat_id,
            content=ai_response_text,
            message_type=MessageType.TEXT,
            is_user_message=False,
            ai_service=ai_service
        )
        db.add(ai_message)
        db.commit()
        db.refresh(ai_message)
        
        return [user_message, ai_message]
        
    except Exception as e:
        # If AI response fails, just return the user message
        print(f"AI response failed: {type(e).__name__}: {str(e)}")
        return [user_message]

@router.post("/{chat_id}/messages/audio", response_model=List[MessageSchema])
async def send_audio_message(
    chat_id: int,
    file: UploadFile = File(...),
    ai_service: AIService = Form(AIService.ARABIC_AI),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Send an audio message, transcribe it, and get AI response."""
    # Verify chat belongs to user
    chat = db.query(Chat).filter(
        Chat.id == chat_id,
        Chat.user_id == current_user.id
    ).first()
    
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found"
        )
    
    try:
        # Save uploaded audio file
        file_extension = file.filename.split('.')[-1] if '.' in file.filename else 'wav'
        file_name = f"{uuid.uuid4()}.{file_extension}"
        file_path = UPLOAD_DIR / file_name
        
        with open(file_path, "wb") as buffer:
            content_bytes = await file.read()
            buffer.write(content_bytes)
        
        # Reset file pointer for transcription
        await file.seek(0)
        
        # Transcribe audio
        transcription = await transcribe_audio(file)
        
        # Create user message with transcription
        user_message = Message(
            chat_id=chat_id,
            content=transcription,
            message_type=MessageType.AUDIO,
            is_user_message=True,
            file_path=str(file_path)
        )
        db.add(user_message)
        db.commit()
        db.refresh(user_message)
        
        try:
            # Get AI response based on transcription
            ai_response_text = await get_chat_response(transcription)
            
            # Save AI response as message
            ai_message = Message(
                chat_id=chat_id,
                content=ai_response_text,
                message_type=MessageType.TEXT,
                is_user_message=False,
                ai_service=ai_service
            )
            db.add(ai_message)
            db.commit()
            db.refresh(ai_message)
            
            return [user_message, ai_message]
        except Exception as e:
            # If AI response fails, just return the user message
            print(f"AI response failed for audio: {type(e).__name__}: {str(e)}")
            return [user_message]
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing audio message: {str(e)}"
        )

@router.post("/{chat_id}/messages/image", response_model=List[MessageSchema])
async def send_image_message(
    chat_id: int,
    file: UploadFile = File(...),
    prompt: str = Form("describe the image"),
    ai_service: AIService = Form(AIService.ARABIC_AI),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Send an image message, describe it, and get AI response."""
    # Verify chat belongs to user
    chat = db.query(Chat).filter(
        Chat.id == chat_id,
        Chat.user_id == current_user.id
    ).first()
    
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found"
        )
    
    try:
        # Save uploaded image file
        file_extension = file.filename.split('.')[-1] if '.' in file.filename else 'jpg'
        file_name = f"{uuid.uuid4()}.{file_extension}"
        file_path = UPLOAD_DIR / file_name
        
        with open(file_path, "wb") as buffer:
            content_bytes = await file.read()
            buffer.write(content_bytes)
        
        # Reset file pointer for image description
        await file.seek(0)
        
        # Describe image
        description = await describe_image(file, prompt)
        
        # Create user message with image description
        user_message = Message(
            chat_id=chat_id,
            content=f"Image: {description}",
            message_type=MessageType.IMAGE,
            is_user_message=True,
            file_path=str(file_path)
        )
        db.add(user_message)
        db.commit()
        db.refresh(user_message)
        
        try:
            # Get AI response based on image description
            ai_response_text = await get_chat_response(f"User shared an image: {description}. Please respond accordingly.")
            
            # Save AI response as message
            ai_message = Message(
                chat_id=chat_id,
                content=ai_response_text,
                message_type=MessageType.TEXT,
                is_user_message=False,
                ai_service=ai_service
            )
            db.add(ai_message)
            db.commit()
            db.refresh(ai_message)
            
            return [user_message, ai_message]
        except Exception as e:
            # If AI response fails, just return the user message
            print(f"AI response failed for image: {type(e).__name__}: {str(e)}")
            return [user_message]
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing image message: {str(e)}"
        )

@router.get("/{chat_id}/messages", response_model=List[MessageSchema])
async def get_chat_messages(
    chat_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get all messages for a specific chat."""
    # Verify chat belongs to user
    chat = db.query(Chat).filter(
        Chat.id == chat_id,
        Chat.user_id == current_user.id
    ).first()
    
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found"
        )
    
    messages = db.query(Message).filter(Message.chat_id == chat_id).order_by(Message.created_at).all()
    return messages
