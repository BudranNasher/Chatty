import React, { useState, useRef } from 'react'
import { useChat } from '../contexts/ChatContext'
import { 
  Send, 
  Mic, 
  MicOff, 
  Image as ImageIcon, 
  Paperclip,
  X,
  Loader2
} from 'lucide-react'

const ChatInput: React.FC = () => {
  const { sendTextMessage, sendAudioMessage, sendImageMessage, isSending } = useChat()
  
  const [message, setMessage] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [filePreview, setFilePreview] = useState<string | null>(null)
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (selectedFile) {
      // Handle file upload
      if (selectedFile.type.startsWith('image/')) {
        await sendImageMessage(selectedFile)
      } else if (selectedFile.type.startsWith('audio/')) {
        await sendAudioMessage(selectedFile)
      }
      clearFile()
    } else if (message.trim()) {
      // Handle text message
      await sendTextMessage(message.trim())
      setMessage('')
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        console.log('Audio data available:', event.data.size, 'bytes')
        audioChunksRef.current.push(event.data)
      }

      mediaRecorder.onstop = async () => {
        console.log('Recording stopped. Total chunks:', audioChunksRef.current.length)
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' })
        console.log('Audio blob size:', audioBlob.size, 'bytes')
        const audioFile = new File([audioBlob], 'recording.wav', { type: 'audio/wav' })
        console.log('Audio file size:', audioFile.size, 'bytes')
        await sendAudioMessage(audioFile)
        
        // Cleanup
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start(1000) // Collect data every 1 second
      setIsRecording(true)
      console.log('Recording started...')
    } catch (error) {
      console.error('Error starting recording:', error)
      alert('Could not access microphone. Please check permissions.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      console.log('Stopping recording...')
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setSelectedFile(file)

    // Create preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setFilePreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    } else {
      setFilePreview(null)
    }
  }

  const clearFile = () => {
    setSelectedFile(null)
    setFilePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const canSubmit = (message.trim() || selectedFile) && !isSending && !isRecording

  return (
    <div className="bg-background-secondary border-t border-dark-600 p-4">
      {/* File Preview */}
      {selectedFile && (
        <div className="mb-4 p-3 bg-background-tertiary rounded-lg border border-dark-600">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {filePreview ? (
                <img
                  src={filePreview}
                  alt="Preview"
                  className="w-12 h-12 object-cover rounded border border-dark-600"
                />
              ) : (
                <div className="w-12 h-12 bg-background-primary rounded border border-dark-600 flex items-center justify-center">
                  <Paperclip className="h-5 w-5 text-text-muted" />
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-text-primary">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-text-muted">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              onClick={clearFile}
              className="p-1 hover:bg-background-primary rounded"
            >
              <X className="h-4 w-4 text-text-muted" />
            </button>
          </div>
        </div>
      )}

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="flex items-end space-x-3">
        {/* File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,audio/*"
          onChange={handleFileSelect}
          className="hidden"
        />

        {/* File Upload Button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="btn-ghost p-3 flex-shrink-0"
          disabled={isSending || isRecording}
        >
          <ImageIcon className="h-5 w-5" />
        </button>

        {/* Text Input */}
        <div className="flex-1">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              selectedFile 
                ? "Add a message (optional)..." 
                : "Type a message..."
            }
            className="input-primary w-full resize-none"
            rows={1}
            style={{
              minHeight: '44px',
              maxHeight: '120px',
              height: 'auto',
            }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement
              target.style.height = 'auto'
              target.style.height = `${Math.min(target.scrollHeight, 120)}px`
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                if (canSubmit) {
                  handleSubmit(e)
                }
              }
            }}
            disabled={isSending || isRecording}
          />
        </div>

        {/* Voice Recording Button */}
        <button
          type="button"
          onClick={isRecording ? stopRecording : startRecording}
          className={`p-3 rounded-lg transition-colors flex-shrink-0 ${
            isRecording
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'btn-ghost'
          }`}
          disabled={isSending}
        >
          {isRecording ? (
            <MicOff className="h-5 w-5" />
          ) : (
            <Mic className="h-5 w-5" />
          )}
        </button>

        {/* Send Button */}
        <button
          type="submit"
          disabled={!canSubmit}
          className="btn-primary p-3 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSending ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Send className="h-5 w-5" />
          )}
        </button>
      </form>

      {/* Recording Indicator */}
      {isRecording && (
        <div className="mt-3 flex items-center justify-center space-x-2 text-red-400">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
          <span className="text-sm">Recording... Click mic to stop</span>
        </div>
      )}
    </div>
  )
}

export default ChatInput
