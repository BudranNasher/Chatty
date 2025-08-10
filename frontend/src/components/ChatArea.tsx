import React, { useEffect, useRef } from 'react'
import { useChat } from '../contexts/ChatContext'
import { Message } from '../utils/api'
import { 
  Bot, 
  User, 
  Image as ImageIcon, 
  Mic, 
  FileText,
  Clock
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import ChatInput from './ChatInput'

const ChatArea: React.FC = () => {
  const { currentChat, messages, isLoading } = useChat()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const formatMessageTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true })
    } catch {
      return 'now'
    }
  }

  const getMessageIcon = (message: Message) => {
    if (message.is_user_message) {
      switch (message.message_type) {
        case 'audio':
          return <Mic className="h-4 w-4" />
        case 'image':
          return <ImageIcon className="h-4 w-4" />
        default:
          return <User className="h-4 w-4" />
      }
    }
    return <Bot className="h-4 w-4" />
  }

  const getAIServiceBadge = (aiService: string | null) => {
    if (!aiService) return null
    
    const serviceNames: { [key: string]: string } = {
      openai: 'GPT',
      arabic_ai: 'Arabic AI',
      anthropic: 'Claude',
      google: 'Gemini'
    }

    return (
      <span className="text-xs bg-primary-500/20 text-primary-400 px-2 py-1 rounded-full">
        {serviceNames[aiService] || aiService}
      </span>
    )
  }

  if (!currentChat) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background-primary">
        <div className="text-center">
          <div className="bg-primary-500/10 p-8 rounded-full mb-6 inline-block">
            <FileText className="h-16 w-16 text-primary-500" />
          </div>
          <h3 className="text-2xl font-semibold text-text-primary mb-2">
            Select a chat to start
          </h3>
          <p className="text-text-secondary max-w-md">
            Choose an existing conversation from the sidebar or create a new chat to begin chatting with AI.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-background-primary">
      {/* Chat Header */}
      <div className="bg-background-secondary border-b border-dark-600 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-text-primary">
              {currentChat.title} (ID: {currentChat.id})
            </h2>
            <p className="text-sm text-text-secondary">
              {messages.length} messages (Context: {currentChat.messages?.length || 0} from API)
            </p>
          </div>
          
          <div className="flex items-center space-x-2 text-xs text-text-muted">
            <Clock className="h-3 w-3" />
            <span>
              Created {formatMessageTime(currentChat.created_at)}
            </span>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-6 py-4">
        {isLoading && messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto mb-4"></div>
              <p className="text-text-muted">Loading messages...</p>
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="bg-primary-500/10 p-6 rounded-full mb-4 inline-block">
                <Bot className="h-12 w-12 text-primary-500" />
              </div>
              <h3 className="text-xl font-semibold text-text-primary mb-2">
                Start the conversation
              </h3>
              <p className="text-text-secondary">
                Send a message, upload an image, or record audio to begin.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Debug info */}
            <div className="bg-yellow-500/20 p-3 rounded text-yellow-200 text-sm">
              DEBUG: Messages array length: {messages.length}
              {messages.length > 0 && (
                <div>First message: {JSON.stringify(messages[0])}</div>
              )}
            </div>
            
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex items-start space-x-3 chat-message ${
                  message.is_user_message ? 'flex-row-reverse space-x-reverse' : ''
                }`}
              >
                {/* Avatar */}
                <div
                  className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    message.is_user_message
                      ? 'bg-primary-500 text-black'
                      : 'bg-background-tertiary text-primary-500'
                  }`}
                >
                  {getMessageIcon(message)}
                </div>

                {/* Message Content */}
                <div
                  className={`max-w-[70%] ${
                    message.is_user_message ? 'text-right' : 'text-left'
                  }`}
                >
                  <div
                    className={`rounded-2xl px-4 py-3 ${
                      message.is_user_message
                        ? 'bg-primary-500 text-black'
                        : 'bg-background-secondary text-text-primary border border-dark-600'
                    }`}
                  >
                    {/* Message Type Badge */}
                    {message.message_type !== 'text' && (
                      <div className="mb-2">
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            message.is_user_message
                              ? 'bg-black/20 text-black'
                              : 'bg-primary-500/20 text-primary-400'
                          }`}
                        >
                          {message.message_type === 'audio' ? '🎤 Audio' : '🖼️ Image'}
                        </span>
                      </div>
                    )}

                    {/* Message Text */}
                    <div className="whitespace-pre-wrap break-words">
                      {message.content}
                    </div>

                    {/* AI Service Badge */}
                    {!message.is_user_message && message.ai_service && (
                      <div className="mt-2">
                        {getAIServiceBadge(message.ai_service)}
                      </div>
                    )}
                  </div>

                  {/* Timestamp */}
                  <div
                    className={`text-xs text-text-muted mt-1 ${
                      message.is_user_message ? 'text-right' : 'text-left'
                    }`}
                  >
                    {formatMessageTime(message.created_at)}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Chat Input */}
      <ChatInput />
    </div>
  )
}

export default ChatArea
