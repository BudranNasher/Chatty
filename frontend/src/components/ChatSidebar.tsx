import React, { useState } from 'react'
import { useChat } from '../contexts/ChatContext'
import { useAuth } from '../contexts/AuthContext'
import { 
  Plus, 
  MessageSquare, 
  Trash2, 
  MoreVertical, 
  Search,
  LogOut,
  MessageCircle
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const ChatSidebar: React.FC = () => {
  const { user, logout } = useAuth()
  const { 
    chats, 
    currentChat, 
    createChat, 
    selectChat, 
    deleteChat, 
    isLoading 
  } = useChat()
  
  const [searchTerm, setSearchTerm] = useState('')
  const [showNewChatInput, setShowNewChatInput] = useState(false)
  const [newChatTitle, setNewChatTitle] = useState('')
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null)

  const filteredChats = chats.filter(chat =>
    chat.title.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleCreateChat = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newChatTitle.trim()) return

    await createChat(newChatTitle.trim())
    setNewChatTitle('')
    setShowNewChatInput(false)
  }

  const handleDeleteChat = async (chatId: number, e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm('Are you sure you want to delete this chat?')) {
      await deleteChat(chatId)
    }
    setActiveDropdown(null)
  }

  const formatChatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true })
    } catch {
      return 'Recently'
    }
  }

  return (
    <div className="w-80 bg-background-secondary border-r border-dark-600 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-dark-600">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <div className="bg-primary-500 p-2 rounded-lg">
              <MessageCircle className="h-5 w-5 text-black" />
            </div>
            <h1 className="text-lg font-bold text-text-primary">Chatty</h1>
          </div>
          
          <button
            onClick={logout}
            className="btn-ghost p-2"
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        {/* User Info */}
        <div className="text-sm text-text-secondary mb-4">
          Welcome, {user?.username}
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search chats..."
            className="input-primary w-full pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* New Chat Button */}
        {!showNewChatInput ? (
          <button
            onClick={() => setShowNewChatInput(true)}
            className="btn-primary w-full flex items-center justify-center space-x-2"
            disabled={isLoading}
          >
            <Plus className="h-4 w-4" />
            <span>New Chat</span>
          </button>
        ) : (
          <form onSubmit={handleCreateChat} className="space-y-2">
            <input
              type="text"
              placeholder="Chat title..."
              className="input-primary w-full"
              value={newChatTitle}
              onChange={(e) => setNewChatTitle(e.target.value)}
              autoFocus
            />
            <div className="flex space-x-2">
              <button
                type="submit"
                className="btn-primary flex-1"
                disabled={!newChatTitle.trim() || isLoading}
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowNewChatInput(false)
                  setNewChatTitle('')
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {isLoading && chats.length === 0 ? (
          <div className="p-4 text-center text-text-muted">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-500 mx-auto mb-2"></div>
            Loading chats...
          </div>
        ) : filteredChats.length === 0 ? (
          <div className="p-4 text-center text-text-muted">
            {searchTerm ? 'No chats found' : 'No chats yet. Create your first chat!'}
          </div>
        ) : (
          <div className="p-2">
            {filteredChats.map((chat) => (
              <div
                key={chat.id}
                className={`relative group p-3 rounded-lg cursor-pointer transition-colors mb-2 ${
                  currentChat?.id === chat.id
                    ? 'bg-primary-500/10 border border-primary-500/20'
                    : 'hover:bg-background-tertiary'
                }`}
                onClick={() => selectChat(chat.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <MessageSquare className="h-4 w-4 text-text-muted flex-shrink-0" />
                      <h3 className="text-sm font-medium text-text-primary truncate">
                        {chat.title}
                      </h3>
                    </div>
                    <p className="text-xs text-text-muted">
                      {formatChatTime(chat.updated_at || chat.created_at)}
                    </p>
                  </div>

                  {/* Dropdown Menu */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setActiveDropdown(activeDropdown === chat.id ? null : chat.id)
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-background-primary rounded transition-opacity"
                    >
                      <MoreVertical className="h-4 w-4 text-text-muted" />
                    </button>

                    {activeDropdown === chat.id && (
                      <div className="absolute right-0 top-8 bg-background-primary border border-dark-600 rounded-lg shadow-lg py-1 z-10 min-w-[120px]">
                        <button
                          onClick={(e) => handleDeleteChat(chat.id, e)}
                          className="w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-red-500/10 flex items-center space-x-2"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ChatSidebar
