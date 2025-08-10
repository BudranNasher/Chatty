import axios from 'axios'

// Create axios instance for backend API
export const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    console.log('Making API request to:', config.url)
    console.log('Token from localStorage:', token ? token.substring(0, 20) + '...' : 'No token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only redirect on 401 if it's not a login attempt
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Chat API functions
export const chatAPI = {
  // Get all chats
  getChats: () => api.get('/chat/'),
  
  // Get specific chat with messages
  getChat: (chatId: number) => api.get(`/chat/${chatId}`),
  
  // Create new chat
  createChat: (title: string) => api.post('/chat/', { title }),
  
  // Delete chat
  deleteChat: (chatId: number) => api.delete(`/chat/${chatId}`),
  
  // Send text message
  sendTextMessage: (chatId: number, content: string, aiService: string = 'arabic_ai') => {
    const formData = new FormData()
    formData.append('content', content)
    formData.append('ai_service', aiService)
    return api.post(`/chat/${chatId}/messages/text`, formData)
  },
  
  // Send audio message
  sendAudioMessage: (chatId: number, audioFile: File, aiService: string = 'arabic_ai') => {
    const formData = new FormData()
    formData.append('file', audioFile)
    formData.append('ai_service', aiService)
    return api.post(`/chat/${chatId}/messages/audio`, formData)
  },
  
  // Send image message
  sendImageMessage: (chatId: number, imageFile: File, prompt: string = 'describe the image', aiService: string = 'arabic_ai') => {
    const formData = new FormData()
    formData.append('file', imageFile)
    formData.append('prompt', prompt)
    formData.append('ai_service', aiService)
    return api.post(`/chat/${chatId}/messages/image`, formData)
  },
  
  // Get chat messages
  getMessages: (chatId: number) => api.get(`/chat/${chatId}/messages`),
}

// Types for API responses
export interface Chat {
  id: number
  title: string
  user_id: number
  created_at: string
  updated_at: string | null
}

export interface Message {
  id: number
  chat_id: number
  content: string
  message_type: 'text' | 'audio' | 'image'
  is_user_message: boolean
  ai_service: string | null
  file_path: string | null
  created_at: string
}

export interface ChatWithMessages extends Chat {
  messages: Message[]
}
