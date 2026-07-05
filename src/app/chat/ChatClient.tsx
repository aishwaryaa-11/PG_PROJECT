'use client'

import { useState, useEffect, useRef } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { sendMessage, markAsRead } from './actions'
import { Send, User } from 'lucide-react'

export default function ChatClient({ 
  initialConversations, 
  initialMessages,
  userId,
  selectedConvId
}: { 
  initialConversations: any[], 
  initialMessages: any[],
  userId: string,
  selectedConvId: string | null
}) {
  const [activeConvId, setActiveConvId] = useState<string | null>(selectedConvId || (initialConversations.length > 0 ? initialConversations[0].conversation_id : null))
  const [messages, setMessages] = useState<any[]>(initialMessages)
  const [inputText, setInputText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set())
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (!activeConvId) return

    // Mark as read when switching conversations
    markAsRead(activeConvId)

    const channel = supabase.channel(`chat_${activeConvId}`)
    
    channel.on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${activeConvId}` },
      (payload) => {
        setMessages((prev) => [...prev, payload.new])
        if (payload.new.receiver_id === userId) {
          markAsRead(activeConvId)
        }
      }
    )
    .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [activeConvId, supabase, userId])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputText.trim() || !activeConvId) return

    const activeConv = initialConversations.find(c => c.conversation_id === activeConvId)
    if (!activeConv) return

    const receiverId = activeConv.other_user.id
    const tempMessage = inputText
    setInputText('')

    // Optimistic UI could go here
    await sendMessage(receiverId, tempMessage)
  }

  const activeConv = initialConversations.find(c => c.conversation_id === activeConvId)

  return (
    <div className="flex h-[calc(100vh-100px)] border border-border bg-white rounded-2xl overflow-hidden shadow-soft">
      {/* Sidebar */}
      <div className="w-1/3 border-r border-border bg-surface flex flex-col">
        <div className="p-5 border-b border-border">
          <h2 className="font-serif text-xl font-bold text-ink">Messages</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {initialConversations.map((conv) => (
            <button
              key={conv.conversation_id}
              onClick={() => setActiveConvId(conv.conversation_id)}
              className={`w-full text-left p-4 flex items-center gap-3 transition-colors ${
                activeConvId === conv.conversation_id ? 'bg-primary/5 border-l-4 border-primary' : 'hover:bg-surface-hover border-l-4 border-transparent'
              }`}
            >
              <div className="relative">
                {conv.other_user.avatar_url ? (
                  <img src={conv.other_user.avatar_url} alt={conv.other_user.name} className="w-12 h-12 rounded-full object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-border flex items-center justify-center text-text-muted">
                    <User size={24} />
                  </div>
                )}
                {/* Online indicator mock */}
                {onlineUsers.has(conv.other_user.id) && (
                  <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-forest border-2 border-white rounded-full"></div>
                )}
              </div>
              <div className="flex-1 overflow-hidden">
                <h4 className="font-semibold text-ink text-sm truncate">{conv.other_user.name || 'User'}</h4>
                <p className="text-text-muted text-xs truncate">{conv.last_message}</p>
              </div>
            </button>
          ))}
          {initialConversations.length === 0 && (
            <div className="p-8 text-center text-text-muted text-sm">
              No conversations yet.
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-background relative">
        {activeConvId ? (
          <>
            {/* Chat Header */}
            <div className="p-5 border-b border-border bg-white flex justify-between items-center z-10 shadow-sm">
              <div className="flex items-center gap-3">
                 {activeConv?.other_user.avatar_url ? (
                    <img src={activeConv?.other_user.avatar_url} alt="avatar" className="w-10 h-10 rounded-full object-cover" />
                 ) : (
                    <div className="w-10 h-10 rounded-full bg-surface flex items-center justify-center border border-border"><User size={20} className="text-text-muted"/></div>
                 )}
                 <div>
                   <h3 className="font-semibold text-ink">{activeConv?.other_user.name || 'User'}</h3>
                   <p className="text-xs text-text-muted">StayMate Member</p>
                 </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.filter(m => m.conversation_id === activeConvId).map((msg) => {
                const isMe = msg.sender_id === userId
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] p-3.5 rounded-2xl ${
                      isMe 
                        ? 'bg-primary text-white rounded-tr-sm' 
                        : 'bg-white border border-border text-ink rounded-tl-sm'
                    }`}>
                      <p className="text-sm leading-relaxed">{msg.message}</p>
                    </div>
                  </div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t border-border">
              <form onSubmit={handleSend} className="flex gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 bg-surface border border-border rounded-full px-5 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white p-3 rounded-full transition-colors flex items-center justify-center shadow-sm"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-text-muted">
            <MessageCircle size={48} className="mb-4 opacity-20" />
            <p>Select a conversation to start chatting</p>
          </div>
        )}
      </div>
    </div>
  )
}

// Temporary import just for the empty state icon
import { MessageCircle } from 'lucide-react'
