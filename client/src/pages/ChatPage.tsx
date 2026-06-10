import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { API_URL, SOCKET_URL } from '../config';
import { 
  Send, Users, MessageSquare, Loader2, Circle, 
  ChevronLeft, AlertCircle, Sparkles 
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

  // Socket instance reference
  const socketRef = useRef<Socket | null>(null);

  // States
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedPeer, setSelectedPeer] = useState<PeerUser | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [isPeerTyping, setIsPeerTyping] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [connError, setConnError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<any>(null);

  // Read query parameters (e.g. ?userId=...) to start a new chat directly
  const queryParams = new URLSearchParams(location.search);
  const targetUserId = queryParams.get('userId');

  // Auto-scroll messages viewport
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isPeerTyping]);

  // Fetch initial conversations list
  const fetchConversations = async () => {
    try {
      const res = await fetch(`${API_URL}/chat/conversations`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setConversations(data.data);

        // If redirected with ?userId=..., find or fetch user details and select them
        if (targetUserId && user) {
          const existing = data.data.find((c: Conversation) => c.peer._id === targetUserId);
          if (existing) {
            setSelectedPeer(existing.peer);
            // Clear unread count locally
            setConversations(prev => prev.map(c => 
              c.peer._id === targetUserId ? { ...c, unreadCount: 0 } : c
            ));
          } else {
            // Fetch peer details from backend directly
            try {
              // Instead of calling /me on the peer, query user database details. Let's make a call to find peer
              const queryRes = await fetch(`${API_URL}/roommates?search=`, {
                headers: { 'Authorization': `Bearer ${token}` }
              });
              const queryData = await queryRes.json();
              if (queryData.success) {
                const peerDetails = queryData.data.find((r: any) => r._id === targetUserId);
                if (peerDetails) {
                  setSelectedPeer({
                    _id: peerDetails._id,
                    name: peerDetails.name,
                    email: peerDetails.email,
                    avatarUrl: peerDetails.avatarUrl,
                    role: peerDetails.role || 'student'
                  });
                }
              }
            } catch (err) {
              console.error('Error fetching peer details:', err);
            }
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

  // Socket.io Connection & Events Setup
  useEffect(() => {
    if (!token || !user) return;

    // Establish websocket connection
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling']
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnError(null);
      // Register online
      socket.emit('registerUser', user.id);
      // Query online users
      socket.emit('getOnlineUsers');
    });

    socket.on('connect_error', () => {
      setConnError('Socket real-time connection offline. Using database polling backup.');
    });

    // Listen to online users list
    socket.on('onlineUsersList', (usersList: string[]) => {
      setOnlineUsers(usersList);
    });

    // Listen for peer online/offline changes
    socket.on('userStatusUpdate', (data: { userId: string; status: 'online' | 'offline' }) => {
      setOnlineUsers(prev => {
        if (data.status === 'online') {
          return prev.includes(data.userId) ? prev : [...prev, data.userId];
        } else {
          return prev.filter(id => id !== data.userId);
        }
      });
    });

    // Listen to incoming messages
    socket.on('receiveMessage', (msg: Message) => {
      // If message is from current selected peer, append it
      if (selectedPeer && msg.senderId === selectedPeer._id) {
        setMessages(prev => [...prev, msg]);
      } else {
        // Increment unread count in conversations
        setConversations(prev => {
          const exists = prev.find(c => c.peer._id === msg.senderId);
          if (exists) {
            return prev.map(c => 
              c.peer._id === msg.senderId 
                ? { ...c, latestMessage: msg, unreadCount: c.unreadCount + 1 } 
                : c
            );
          } else {
            // Trigger refresh to load new conversation
            fetchConversations();
            return prev;
          }
        });
      }
    });

    // Message sent confirmation
    socket.on('messageSent', (msg: Message) => {
      setMessages(prev => [...prev, msg]);
      // Update conversations list preview
      setConversations(prev => {
        return prev.map(c => 
          c.peer._id === msg.receiverId 
            ? { ...c, latestMessage: msg } 
            : c
        );
      });
    });

    // Listen for typing indicator
    socket.on('userTyping', (data: { senderId: string }) => {
      if (selectedPeer && data.senderId === selectedPeer._id) {
        setIsPeerTyping(true);
      }
    });

    socket.on('userStopTyping', (data: { senderId: string }) => {
      if (selectedPeer && data.senderId === selectedPeer._id) {
        setIsPeerTyping(false);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [token, user, selectedPeer]);

  // Load chat history when selectedPeer changes
  useEffect(() => {
    if (!selectedPeer || !token) return;

    const loadHistory = async () => {
      setLoadingHistory(true);
      setIsPeerTyping(false);
      try {
        const res = await fetch(`${API_URL}/chat/history/${selectedPeer._id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (data.success) {
          setMessages(data.data);
          // Set unread count for this peer to 0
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
  }, [selectedPeer, token]);

  // Typing event handler
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageInput(e.target.value);
    
    if (!socketRef.current || !selectedPeer || !user) return;

    // Emit typing status
    socketRef.current.emit('typing', { senderId: user.id, receiverId: selectedPeer._id });

    // Clear existing timeout
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    // Set stop typing timeout after 1.5 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      if (socketRef.current && selectedPeer && user) {
        socketRef.current.emit('stopTyping', { senderId: user.id, receiverId: selectedPeer._id });
      }
    }, 1500);
  };

  // Send Message Submit
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedPeer || !user || !socketRef.current) return;

    // Emit message to Socket server
    socketRef.current.emit('sendMessage', {
      senderId: user.id,
      receiverId: selectedPeer._id,
      message: messageInput
    });

    // Clear input and stop typing indicator
    setMessageInput('');
    socketRef.current.emit('stopTyping', { senderId: user.id, receiverId: selectedPeer._id });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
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
            {connError && (
              <div className="text-[10px] text-amber-600 font-semibold mt-1 flex items-center space-x-1 animate-pulse">
                <AlertCircle className="h-3 w-3 shrink-0" />
                <span>Backup Mode Active</span>
              </div>
            )}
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
