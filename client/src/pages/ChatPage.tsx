import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { 
  Send, Users, MessageSquare, Loader2, Circle, 
  ChevronLeft, Sparkles 
} from 'lucide-react';

interface PeerUser {
  _id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: string;
}

interface Message {
  _id: string;
  senderId: string;
  receiverId: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface Conversation {
  peer: PeerUser;
  latestMessage: Message;
  unreadCount: number;
}

export const ChatPage: React.FC = () => {
  const { user, token } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // States
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedPeer, setSelectedPeer] = useState<PeerUser | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [isPeerTyping, setIsPeerTyping] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingConvs, setLoadingConvs] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<any>(null);
  
  // Realtime channel references
  const presenceChannelRef = useRef<any>(null);
  const typingChannelRef = useRef<any>(null);

  // Read query parameters to start a new chat directly
  const queryParams = new URLSearchParams(location.search);
  const targetUserId = queryParams.get('userId');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isPeerTyping]);
  
  // Helper to generate conversation ID
  const getConversationId = (id1: string, id2: string) => {
    return [id1, id2].sort().join('_');
  };

  // Fetch initial conversations list
  const fetchConversations = async () => {
    if (!user) return;
    try {
      // Fetch latest messages for user
      const { data: messagesData, error: msgsError } = await supabase
        .from('messages')
        .select(`
          id, message, created_at, read, sender_id, receiver_id, conversation_id,
          sender:profiles!sender_id(id, name, email, avatar_url, role),
          receiver:profiles!receiver_id(id, name, email, avatar_url, role)
        `)
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (msgsError) throw msgsError;

      const convMap = new Map<string, Conversation>();

      messagesData?.forEach((msg: any) => {
        const isSender = msg.sender_id === user.id;
        const peerId = isSender ? msg.receiver_id : msg.sender_id;
        const peerProfile = isSender ? msg.receiver : msg.sender;

        if (!convMap.has(peerId)) {
          convMap.set(peerId, {
            peer: {
              _id: peerProfile.id,
              name: peerProfile.name,
              email: peerProfile.email,
              avatarUrl: peerProfile.avatar_url,
              role: peerProfile.role
            },
            latestMessage: {
              _id: msg.id,
              senderId: msg.sender_id,
              receiverId: msg.receiver_id,
              message: msg.message,
              read: msg.read,
              createdAt: msg.created_at
            },
            unreadCount: (!isSender && !msg.read) ? 1 : 0
          });
        } else {
          // Increment unread count if applicable
          if (!isSender && !msg.read) {
            const conv = convMap.get(peerId)!;
            conv.unreadCount += 1;
          }
        }
      });

      let convsList = Array.from(convMap.values());
      setConversations(convsList);

      // If redirected with ?userId=..., find or fetch user details and select them
      if (targetUserId) {
        const existing = convsList.find((c: Conversation) => c.peer._id === targetUserId);
        if (existing) {
          setSelectedPeer(existing.peer);
          setConversations(prev => prev.map(c => 
            c.peer._id === targetUserId ? { ...c, unreadCount: 0 } : c
          ));
        } else {
          // Fetch peer details
          const { data: peerData, error: peerError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', targetUserId)
            .single();
            
          if (!peerError && peerData) {
            setSelectedPeer({
              _id: peerData.id,
              name: peerData.name,
              email: peerData.email,
              avatarUrl: peerData.avatar_url,
              role: peerData.role || 'student'
            });
          }
        }
      }
    } catch (err) {
      console.error('Error loading conversations:', err);
    } finally {
      setLoadingConvs(false);
    }
  };

  useEffect(() => {
    if (token && user) {
      fetchConversations();
    }
  }, [token, user, targetUserId]);

  // Supabase Realtime Setup for Messages, Presence, and Typing
  useEffect(() => {
    if (!token || !user) return;

    // 1. Listen for new messages via Postgres Changes
    const messageSubscription = supabase
      .channel('public:messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `receiver_id=eq.${user.id}` },
        (payload) => {
          const newMsg = payload.new as any;
          const msgObj: Message = {
            _id: newMsg.id,
            senderId: newMsg.sender_id,
            receiverId: newMsg.receiver_id,
            message: newMsg.message,
            read: newMsg.read,
            createdAt: newMsg.created_at
          };
          
          if (selectedPeer && msgObj.senderId === selectedPeer._id) {
            setMessages(prev => [...prev, msgObj]);
            // Mark as read optionally
            supabase.from('messages').update({ read: true }).eq('id', msgObj._id).then();
          } else {
             fetchConversations();
          }
        }
      )
      .subscribe();

    // 2. Presence tracking
    const presenceChannel = supabase.channel('online-users', {
      config: { presence: { key: user.id } }
    });
    
    presenceChannelRef.current = presenceChannel;

    presenceChannel.on('presence', { event: 'sync' }, () => {
      const state = presenceChannel.presenceState();
      const onlineIds = Object.keys(state);
      setOnlineUsers(onlineIds);
    });

    presenceChannel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await presenceChannel.track({ online_at: new Date().toISOString() });
      }
    });

    // 3. Typing indicators via Broadcast
    const typingChannel = supabase.channel('typing-indicators');
    typingChannelRef.current = typingChannel;

    typingChannel.on('broadcast', { event: 'typing' }, (payload) => {
      if (selectedPeer && payload.senderId === selectedPeer._id && payload.receiverId === user.id) {
        setIsPeerTyping(true);
      }
    });

    typingChannel.on('broadcast', { event: 'stopTyping' }, (payload) => {
      if (selectedPeer && payload.senderId === selectedPeer._id && payload.receiverId === user.id) {
        setIsPeerTyping(false);
      }
    });

    typingChannel.subscribe();

    return () => {
      messageSubscription.unsubscribe();
      presenceChannel.unsubscribe();
      typingChannel.unsubscribe();
    };
  }, [token, user, selectedPeer]);

  // Load chat history when selectedPeer changes
  useEffect(() => {
    if (!selectedPeer || !user) return;

    const loadHistory = async () => {
      setLoadingHistory(true);
      setIsPeerTyping(false);
      try {
        const convId = getConversationId(user.id, selectedPeer._id);
        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .eq('conversation_id', convId)
          .order('created_at', { ascending: true });

        if (error) throw error;
        
        const history: Message[] = data.map(msg => ({
          _id: msg.id,
          senderId: msg.sender_id,
          receiverId: msg.receiver_id,
          message: msg.message,
          read: msg.read,
          createdAt: msg.created_at
        }));
        
        setMessages(history);

        // Mark unread messages as read
        const unreadIds = data.filter(m => m.receiver_id === user.id && !m.read).map(m => m.id);
        if (unreadIds.length > 0) {
          await supabase.from('messages').update({ read: true }).in('id', unreadIds);
          setConversations(prev => prev.map(c => 
            c.peer._id === selectedPeer._id ? { ...c, unreadCount: 0 } : c
          ));
        }

      } catch (err) {
        console.error('Error fetching chat history:', err);
      } finally {
        setLoadingHistory(false);
      }
    };

    loadHistory();
  }, [selectedPeer, user]);

  // Typing event handler
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageInput(e.target.value);
    
    if (!typingChannelRef.current || !selectedPeer || !user) return;

    // Emit typing status via broadcast
    typingChannelRef.current.send({
      type: 'broadcast',
      event: 'typing',
      payload: { senderId: user.id, receiverId: selectedPeer._id }
    });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      if (typingChannelRef.current && selectedPeer && user) {
        typingChannelRef.current.send({
          type: 'broadcast',
          event: 'stopTyping',
          payload: { senderId: user.id, receiverId: selectedPeer._id }
        });
      }
    }, 1500);
  };

  // Send Message Submit
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedPeer || !user) return;

    const msgContent = messageInput;
    setMessageInput('');
    
    // Stop typing
    if (typingChannelRef.current) {
      typingChannelRef.current.send({
        type: 'broadcast',
        event: 'stopTyping',
        payload: { senderId: user.id, receiverId: selectedPeer._id }
      });
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    // Save to DB
    const convId = getConversationId(user.id, selectedPeer._id);
    const { data, error } = await supabase
      .from('messages')
      .insert({
        sender_id: user.id,
        receiver_id: selectedPeer._id,
        message: msgContent,
        conversation_id: convId
      })
      .select()
      .single();

    if (!error && data) {
      const newMsg: Message = {
        _id: data.id,
        senderId: data.sender_id,
        receiverId: data.receiver_id,
        message: data.message,
        read: data.read,
        createdAt: data.created_at
      };
      
      setMessages(prev => [...prev, newMsg]);
      
      // Update sidebar
      setConversations(prev => {
        const exists = prev.find(c => c.peer._id === selectedPeer._id);
        if (exists) {
          return prev.map(c => c.peer._id === selectedPeer._id ? { ...c, latestMessage: newMsg } : c);
        } else {
           fetchConversations();
           return prev;
        }
      });
    }
  };

  return (
    <div className="h-[calc(100vh-4rem)] bg-slate-50 flex overflow-hidden">
      <div className="max-w-7xl mx-auto w-full flex bg-white border-x border-slate-100 shadow-sm">
        
        {/* Left Column: Conversations List */}
        <div className={`w-full md:w-80 border-r border-slate-100 flex flex-col shrink-0 ${
          selectedPeer ? 'hidden md:flex' : 'flex'
        }`}>
          {/* Header */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/60">
            <h2 className="font-extrabold text-slate-900 text-lg flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-primary-500" />
              <span>Direct Messages</span>
            </h2>
          </div>

          {/* Conversations */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
            {loadingConvs ? (
              <div className="text-center py-10 flex flex-col items-center justify-center space-y-2">
                <Loader2 className="h-6 w-6 text-primary-500 animate-spin" />
                <span className="text-xs text-slate-400 font-semibold">Loading chats...</span>
              </div>
            ) : conversations.length === 0 ? (
              <div className="text-center py-16 px-4">
                <Users className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <p className="text-xs text-slate-500 font-bold">No active conversations</p>
                <p className="text-[10px] text-slate-400 mt-1">Start a conversation from the Roommates list or PG stays details panel.</p>
              </div>
            ) : (
              conversations.map(c => {
                const isOnline = onlineUsers.includes(c.peer._id);
                const isSelected = selectedPeer?._id === c.peer._id;

                return (
                  <button
                    key={c.peer._id}
                    onClick={() => {
                      setSelectedPeer(c.peer);
                      // Clear search query param on navigation
                      if (location.search) navigate('/chat', { replace: true });
                    }}
                    className={`w-full text-left p-4 flex items-center space-x-3 transition cursor-pointer hover:bg-slate-50 ${
                      isSelected ? 'bg-primary-50/40 border-l-4 border-primary-500 pl-3' : ''
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img 
                        src={c.peer.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80'} 
                        alt={c.peer.name} 
                        className="h-11 w-11 rounded-full object-cover ring-2 ring-slate-100"
                      />
                      <Circle className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white ${
                        isOnline ? 'fill-emerald-500 text-emerald-500' : 'fill-slate-300 text-slate-300'
                      }`} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between items-baseline">
                        <span className="font-bold text-slate-900 text-xs truncate max-w-[120px]">{c.peer.name}</span>
                        <span className="text-[9px] text-slate-400">
                          {c.latestMessage ? new Date(c.latestMessage.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                        </span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide truncate mt-0.5">
                        {c.peer.role}
                      </p>
                      <p className={`text-[11px] truncate mt-1 ${c.unreadCount > 0 ? 'font-black text-slate-900' : 'text-slate-500 font-medium'}`}>
                        {c.latestMessage ? c.latestMessage.message : 'No messages'}
                      </p>
                    </div>

                    {c.unreadCount > 0 && (
                      <span className="bg-primary-600 text-white font-extrabold text-[10px] px-2 py-0.5 rounded-full shrink-0 animate-pulse">
                        {c.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Chat Window */}
        <div className={`flex-1 flex flex-col bg-slate-50/30 ${
          selectedPeer ? 'flex' : 'hidden md:flex'
        }`}>
          {selectedPeer ? (
            <>
              {/* Active Chat Header */}
              <div className="p-4 border-b border-slate-100 bg-white flex items-center justify-between shadow-sm shrink-0">
                <div className="flex items-center space-x-3 min-w-0">
                  <button 
                    onClick={() => setSelectedPeer(null)}
                    className="p-1 text-slate-400 hover:text-slate-950 md:hidden cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  
                  <div className="relative shrink-0">
                    <img 
                      src={selectedPeer.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80'} 
                      alt={selectedPeer.name} 
                      className="h-10 w-10 rounded-full object-cover ring-2 ring-primary-50"
                    />
                    <Circle className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border border-white ${
                      onlineUsers.includes(selectedPeer._id) ? 'fill-emerald-500 text-emerald-500' : 'fill-slate-300 text-slate-300'
                    }`} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-extrabold text-slate-900 text-xs truncate max-w-[200px] sm:max-w-xs">{selectedPeer.name}</h3>
                    <p className="text-[9px] font-bold text-slate-400 uppercase leading-none mt-0.5">
                      {selectedPeer.role}
                    </p>
                  </div>
                </div>

                <div className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                  {onlineUsers.includes(selectedPeer._id) ? 'Active Online' : 'Offline'}
                </div>
              </div>

              {/* Messages Panel */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loadingHistory ? (
                  <div className="text-center py-10 flex flex-col items-center justify-center space-y-2">
                    <Loader2 className="h-6 w-6 text-primary-500 animate-spin" />
                    <span className="text-xs text-slate-400 font-semibold">Loading discussion logs...</span>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-16 px-4">
                    <Sparkles className="h-8 w-8 text-primary-300 mx-auto mb-3 animate-pulse" />
                    <p className="text-slate-500 text-xs font-extrabold">Send a message to start conversation</p>
                    <p className="text-[10px] text-slate-400 mt-1">Chat history is secure and encrypted.</p>
                  </div>
                ) : (
                  messages.map(msg => {
                    const isOutgoing = msg.senderId === user?.id;

                    return (
                      <div 
                        key={msg._id}
                        className={`flex ${isOutgoing ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-[75%] p-3.5 rounded-2xl text-xs font-semibold shadow-sm ${
                          isOutgoing 
                            ? 'bg-primary-600 text-white rounded-br-none' 
                            : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none'
                        }`}>
                          <p className="leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                          <span className={`text-[9px] block text-right mt-1.5 ${
                            isOutgoing ? 'text-primary-100' : 'text-slate-400'
                          }`}>
                            {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
                
                {/* Typing Indicator */}
                {isPeerTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-100 p-3.5 rounded-2xl rounded-bl-none flex items-center space-x-1 text-slate-500 text-xs font-semibold shadow-sm">
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                      <span className="ml-1 text-[10px] text-slate-400 italic font-bold">{selectedPeer.name.split(' ')[0]} typing...</span>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input Bar */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-100 bg-white flex items-center space-x-2 shrink-0">
                <input
                  type="text"
                  placeholder={`Write your message to ${selectedPeer.name.split(' ')[0]}...`}
                  value={messageInput}
                  onChange={handleInputChange}
                  className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                />
                <button
                  type="submit"
                  disabled={!messageInput.trim()}
                  className="p-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl transition cursor-pointer shadow shadow-primary-100 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="p-4 bg-primary-50 text-primary-600 rounded-full mb-4">
                <MessageSquare className="h-10 w-10 animate-pulse" />
              </div>
              <h3 className="font-extrabold text-slate-900 text-sm">Select a Conversation</h3>
              <p className="text-xs text-slate-400 font-medium max-w-sm mt-1">
                Choose a classmate or PG stay owner from your conversation sidebar list to start chatting in real time.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
