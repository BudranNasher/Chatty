import httpx
from fastapi import HTTPException, UploadFile
from app.models import AIService
from app.config import settings

async def get_chat_response(message: str) -> str:
    """Get response from Arabic AI chat API."""
    url = "https://agent-api.arabic.ai/v1/chat-messages"
    
    payload = {
        "inputs": {},
        "query": message,
        "response_mode": "blocking",
        "conversation_id": "",
        "user": "user"
    }
    
    headers = {
        "Authorization": f"Bearer {settings.arabic_ai_api_key}",
        "Content-Type": "application/json"
    }
    
    try:
        print(f"Sending request to Arabic AI with payload: {payload}")
        print(f"Headers: {headers}")
        
        async with httpx.AsyncClient() as client:
            response = await client.post(url, json=payload, headers=headers)
            print(f"Response status: {response.status_code}")
            print(f"Response text: {response.text}")
            
            response.raise_for_status()
            
            data = response.json()
            # Extract the answer from the response
            answer = data.get("answer", "Sorry, I couldn't generate a response.")
            print(f"Extracted answer: {answer}")
            return answer
            
    except httpx.HTTPError as e:
        print(f"HTTP Error: {e}")
        print(f"Response content: {e.response.text if hasattr(e, 'response') else 'No response'}")
        raise HTTPException(status_code=500, detail=f"Error calling Arabic AI API: {str(e)}")
    except Exception as e:
        print(f"Unexpected error: {e}")
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")

async def transcribe_audio(audio_file: UploadFile) -> str:
    """Transcribe audio using Tarjama FastScribe API."""
    # For testing purposes, return a mock transcription
    if not settings.tarjama_api_key or settings.tarjama_api_key == "your-tarjama-api-key":
        return f"[Mock transcription] This is a transcribed audio message from file: {audio_file.filename}"
    
    url = "https://fastscribe.tarjama.com/api/asr/"
    
    try:
        # Read the audio file content
        audio_content = await audio_file.read()
        
        # Prepare the file for upload
        files = {
            "file": (audio_file.filename, audio_content, audio_file.content_type)
        }
        
        headers = {
            "Authorization": f"Bearer {settings.tarjama_api_key}"
        }
        
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(url, files=files, headers=headers)
            response.raise_for_status()
            
            data = response.json()
            # Extract transcription from response
            return data.get("transcription", data.get("text", "Could not transcribe audio."))
            
    except httpx.HTTPError as e:
        raise HTTPException(status_code=500, detail=f"Error calling Tarjama API: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")

async def describe_image(image_file: UploadFile, prompt: str = "describe the image") -> str:
    """Describe image using the secret image description API."""
    url = "http://54.157.54.10:5000/generate"
    
    try:
        # Read the image file content
        image_content = await image_file.read()
        
        # Prepare the files and data for upload
        files = {
            "file": (image_file.filename, image_content, image_file.content_type)
        }
        
        data = {
            "prompt": prompt
        }
        
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(url, files=files, data=data)
            response.raise_for_status()
            
            result = response.json()
            # Extract description from response
            return result.get("description", result.get("text", "Could not describe image."))
            
    except httpx.HTTPError as e:
        raise HTTPException(status_code=500, detail=f"Error calling image description API: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")