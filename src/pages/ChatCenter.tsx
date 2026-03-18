import { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { getChats, setChats, getListings, generateId, ChatThread } from '@/lib/dataEngine';
import { useDataSync } from '@/hooks/useDataSync';
import { Send, MessageSquare } from 'lucide-react';

export default function ChatCenter() {
  const { user } = useAuth();
  useDataSync();
  const [searchParams] = useSearchParams();
  const initialChatId = searchParams.get('id');
  const [activeChatId, setActiveChatId] = useState<string | null>(initialChatId);
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  if (!user) return null;

  const allChats = getChats().filter(c => c?.buyerEmail === user?.email || c?.sellerEmail === user?.email);
  const activeChat = allChats.find(c => c.chatId === activeChatId);
  const listings = getListings();

  // If there's only one chat and none is selected, auto-select it
  useEffect(() => {
    if (!activeChatId && allChats.length > 0) {
      setActiveChatId(allChats[0].chatId);
    }
  }, [allChats.length, activeChatId]);

  const sendMessage = () => {
    if (!message.trim() || !activeChat) return;
    const chats = getChats();
    const idx = chats.findIndex(c => c.chatId === activeChat.chatId);
    if (idx === -1) return;
    chats[idx].messages.push({
      id: generateId(),
      senderEmail: user.email,
      text: message.trim(),
      timestamp: new Date().toISOString(),
    });
    setChats(chats);
    setMessage('');
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages.length]);

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold text-foreground mb-6">Chat Center</h1>
      <div className="glass rounded-xl overflow-hidden flex" style={{ height: 'calc(100vh - 180px)' }}>
        {/* Chat List */}
        <div className="w-80 border-r border-border/30 flex flex-col">
          <div className="p-4 border-b border-border/30">
            <p className="text-sm text-muted-foreground">{allChats.length} conversations</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {allChats.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground text-sm">No chats yet</div>
            ) : allChats.map(chat => {
              const listing = listings.find(l => l.id === chat.listingId);
              const otherEmail = chat.buyerEmail === user.email ? chat.sellerEmail : chat.buyerEmail;
              const lastMsg = chat.messages[chat.messages.length - 1];
              return (
                <button key={chat.chatId} onClick={() => setActiveChatId(chat.chatId)}
                  className={`w-full text-left p-4 border-b border-border/20 hover:bg-secondary/30 transition-colors ${
                    activeChatId === chat.chatId ? 'bg-secondary/40' : ''
                  }`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-foreground truncate">{otherEmail}</span>
                    {lastMsg && <span className="text-xs text-muted-foreground">{new Date(lastMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
                  </div>
                  <div className="text-xs text-primary truncate">{listing?.materialName || 'Unknown listing'}</div>
                  {lastMsg && <div className="text-xs text-muted-foreground truncate mt-1">{lastMsg.text}</div>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 flex flex-col">
          {!activeChat ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                <p className="text-sm">Select a conversation</p>
              </div>
            </div>
          ) : (
            <>
              <div className="p-4 border-b border-border/30">
                <div className="text-sm font-medium text-foreground">
                  {activeChat.buyerEmail === user.email ? activeChat.sellerEmail : activeChat.buyerEmail}
                </div>
                <div className="text-xs text-muted-foreground">
                  Re: {listings.find(l => l.id === activeChat.listingId)?.materialName || 'Listing'}
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {activeChat.messages.map(msg => {
                  const isMine = msg.senderEmail === user.email;
                  return (
                    <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] rounded-xl px-4 py-2.5 text-sm ${
                        isMine ? 'gradient-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
                      }`}>
                        {msg.text}
                        <div className={`text-xs mt-1 ${isMine ? 'text-primary-foreground/60' : 'text-muted-foreground'}`}>
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
              <div className="p-4 border-t border-border/30">
                <div className="flex gap-2">
                  <input
                    className="flex-1 bg-secondary/50 border border-border rounded-lg px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="Type a message..."
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && sendMessage()}
                  />
                  <button onClick={sendMessage} className="gradient-primary text-primary-foreground p-2.5 rounded-lg hover:opacity-90 transition-opacity">
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
