import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { chatAPI, Chat, Message, ChatWithMessages } from '../utils/api'
import { useAuth } from './AuthContext'

interface ChatContextType {
  chats: Chat[]
  currentChat: ChatWithMessages | null
  messages: Message[]
  isLoading: boolean
  error: string | null
  
  // Chat operations
  createChat: (title: string) => Promise<void>
  selectChat: (chatId: number) => Promise<void>
  deleteChat: (chatId: number) => Promise<void>
  refreshChats: () => Promise<void>
  
  // Message operations
  sendTextMessage: (content: string, aiService?: string) => Promise<void>
  sendAudioMessage: (audioFile: File, aiService?: string) => Promise<void>
  sendImageMessage: (imageFile: File, prompt?: string, aiService?: string) => Promise<void>
  
  // UI state
  isSending: boolean
  clearError: () => void
}

const ChatContext = createContext<ChatContextType | undefined>(undefined)

export const useChat = () => {
  const context = useContext(ChatContext)
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider')
  }
  return context
}

interface ChatProviderProps {
  children: ReactNode
}

export const ChatProvider: React.FC<ChatProviderProps> = ({ children }) => {
  const { user } = useAuth()
  const [chats, setChats] = useState<Chat[]>([])
  const [currentChat, setCurrentChat] = useState<ChatWithMessages | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load chats on mount
  useEffect(() => {
    if (user) {
      refreshChats()
    }
  }, [user])

  const refreshChats = async () => {
    try {
      setIsLoading(true)
      const response = await chatAPI.getChats()
      setChats(response.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load chats')
    } finally {
      setIsLoading(false)
    }
  }

  const createChat = async (title: string) => {
    try {
      setIsLoading(true)
      const response = await chatAPI.createChat(title)
      const newChat = response.data
      setChats(prev => [newChat, ...prev])
      await selectChat(newChat.id)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create chat')
    } finally {
      setIsLoading(false)
    }
  }

  const selectChat = async (chatId: number) => {
    console.log('🔵 SELECTCHAT: Starting - chatId:', chatId)
    try {
      setIsLoading(true)
      console.log('🔵 SELECTCHAT: Making API call to getChat...')
      const response = await chatAPI.getChat(chatId)
      console.log('🟢 SELECTCHAT: API Success - Full response:', response)
      console.log('🟢 SELECTCHAT: Status:', response.status)
      console.log('🟢 SELECTCHAT: Data:', response.data)
      const chatWithMessages = response.data
      console.log('🟢 SELECTCHAT: Chat object:', chatWithMessages)
      console.log('🟢 SELECTCHAT: Messages array:', chatWithMessages.messages)
      console.log('🟢 SELECTCHAT: Messages length:', chatWithMessages.messages?.length)
      
      console.log('🟡 SELECTCHAT: Setting currentChat...')
      setCurrentChat(chatWithMessages)
      console.log('🟡 SELECTCHAT: Setting messages...')
      setMessages(chatWithMessages.messages || [])
      console.log('🟢 SELECTCHAT: Done - Messages set to:', chatWithMessages.messages || [])
    } catch (err: any) {
      console.error('🔴 SELECTCHAT: Error:', err)
      console.error('🔴 SELECTCHAT: Error response:', err.response)
      console.error('🔴 SELECTCHAT: Error data:', err.response?.data)
      setError(err.response?.data?.detail || 'Failed to load chat')
    } finally {
      setIsLoading(false)
      console.log('🔵 SELECTCHAT: Finished')
    }
  }

  const deleteChat = async (chatId: number) => {
    try {
      await chatAPI.deleteChat(chatId)
      setChats(prev => prev.filter(chat => chat.id !== chatId))
      
      // If deleted chat was current, clear it
      if (currentChat?.id === chatId) {
        setCurrentChat(null)
        setMessages([])
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to delete chat')
    }
  }

  const sendTextMessage = async (content: string, aiService: string = 'arabic_ai') => {
    if (!currentChat) {
      console.log('No current chat selected')
      return
    }

    console.log('Sending message:', content, 'to chat:', currentChat.id)

    try {
      setIsSending(true)
      const response = await chatAPI.sendTextMessage(currentChat.id, content, aiService)
      const newMessages = response.data
      
      console.log('Received response:', newMessages)
      
      // Add both user message and AI response
      setMessages(prev => {
        const updated = [...prev, ...newMessages]
        console.log('Updated messages:', updated)
        return updated
      })
      
      // Update chat list (move to top)
      setChats(prev => {
        const updatedChats = prev.filter(chat => chat.id !== currentChat.id)
        const updatedCurrentChat = { ...currentChat, updated_at: new Date().toISOString() }
        return [updatedCurrentChat, ...updatedChats]
      })
    } catch (err: any) {
      console.error('Error sending message:', err)
      setError(err.response?.data?.detail || 'Failed to send message')
    } finally {
      setIsSending(false)
    }
  }

  const sendAudioMessage = async (audioFile: File, aiService: string = 'arabic_ai') => {
    if (!currentChat) return

    try {
      setIsSending(true)
      const response = await chatAPI.sendAudioMessage(currentChat.id, audioFile, aiService)
      const newMessages = response.data
      
      setMessages(prev => [...prev, ...newMessages])
      
      // Update chat list
      setChats(prev => {
        const updatedChats = prev.filter(chat => chat.id !== currentChat.id)
        const updatedCurrentChat = { ...currentChat, updated_at: new Date().toISOString() }
        return [updatedCurrentChat, ...updatedChats]
      })
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to send audio message')
    } finally {
      setIsSending(false)
    }
  }

  const sendImageMessage = async (imageFile: File, prompt: string = 'describe the image', aiService: string = 'arabic_ai') => {
    if (!currentChat) return

    try {
      setIsSending(true)
      const response = await chatAPI.sendImageMessage(currentChat.id, imageFile, prompt, aiService)
      const newMessages = response.data
      
      setMessages(prev => [...prev, ...newMessages])
      
      // Update chat list
      setChats(prev => {
        const updatedChats = prev.filter(chat => chat.id !== currentChat.id)
        const updatedCurrentChat = { ...currentChat, updated_at: new Date().toISOString() }
        return [updatedCurrentChat, ...updatedChats]
      })
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to send image message')
    } finally {
      setIsSending(false)
    }
  }

  const clearError = () => setError(null)

  const value = {
    chats,
    currentChat,
    messages,
    isLoading,
    error,
    createChat,
    selectChat,
    deleteChat,
    refreshChats,
    sendTextMessage,
    sendAudioMessage,
    sendImageMessage,
    isSending,
    clearError,
  }

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}
