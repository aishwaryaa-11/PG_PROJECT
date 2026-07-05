import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import NavBar from '@/components/NavBar'
import ChatClient from './ChatClient'

export default async function ChatPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const params = await searchParams
  const selectedConvId = params.id as string | null

  if (!user) {
    redirect('/login')
  }

  // Fetch conversations (where user is sender or receiver)
  // Since we don't have a conversations table, we aggregate from messages
  const { data: messages } = await supabase
    .from('messages')
    .select(`
      id,
      conversation_id,
      sender_id,
      receiver_id,
      message,
      created_at,
      read,
      sender:sender_id (id, name, avatar_url),
      receiver:receiver_id (id, name, avatar_url)
    `)
    .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
    .order('created_at', { ascending: false })

  // Aggregate into conversations
  const convsMap = new Map<string, any>()
  const rawMessages: any[] = []

  if (messages) {
    messages.forEach(msg => {
      // Need a flat object for the client
      const flatMsg = {
        id: msg.id,
        conversation_id: msg.conversation_id,
        sender_id: msg.sender_id,
        receiver_id: msg.receiver_id,
        message: msg.message,
        created_at: msg.created_at,
        read: msg.read
      }
      rawMessages.push(flatMsg)

      if (!convsMap.has(msg.conversation_id)) {
        const isSender = msg.sender_id === user.id
        const otherUser = isSender ? msg.receiver : msg.sender
        
        convsMap.set(msg.conversation_id, {
          conversation_id: msg.conversation_id,
          other_user: Array.isArray(otherUser) ? otherUser[0] : otherUser,
          last_message: msg.message,
          last_message_time: msg.created_at,
          unread_count: (!msg.read && msg.receiver_id === user.id) ? 1 : 0
        })
      } else {
        const conv = convsMap.get(msg.conversation_id)
        if (!msg.read && msg.receiver_id === user.id) {
          conv.unread_count += 1
        }
      }
    })
  }

  const initialConversations = Array.from(convsMap.values()).sort((a, b) => 
    new Date(b.last_message_time).getTime() - new Date(a.last_message_time).getTime()
  )

  // Re-sort messages oldest to newest for the chat window
  rawMessages.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <NavBar />
      
      <main className="flex-grow w-full max-w-6xl mx-auto px-8 py-8 relative z-10">
        <ChatClient 
          initialConversations={initialConversations} 
          initialMessages={rawMessages} 
          userId={user.id}
          selectedConvId={selectedConvId || null}
        />
      </main>
    </div>
  )
}
