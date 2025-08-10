import React from 'react'
import { ChatProvider } from '../contexts/ChatContext'
import ChatSidebar from '../components/ChatSidebar'
import ChatArea from '../components/ChatArea'
import ErrorBoundary from '../components/ErrorBoundary'

const Chat: React.FC = () => {
  return (
    <ErrorBoundary>
      <ChatProvider>
        <div className="min-h-screen bg-background-primary flex">
          <ChatSidebar />
          <ChatArea />
        </div>
      </ChatProvider>
    </ErrorBoundary>
  )
}

export default Chat
