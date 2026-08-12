import { useEffect } from 'react';
import { useAiStore } from '../store/useAiStore';
import {
  LayoutTemplate,
  RefreshCw,
  Sparkles,
  Wand2,
  Library,
  MessageSquarePlus,
  MessageSquare,
  Cpu,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'studio', label: 'Tasarım Stüdyosu', icon: LayoutTemplate },
  { id: 'convert', label: 'Format Dönüştürücü', icon: RefreshCw },
  { id: 'assistant', label: 'AI Asistan', icon: Sparkles },
  { id: 'generate', label: 'Görsel Üret (Yerel)', icon: Wand2, local: true },
  { id: 'collection', label: 'Koleksiyon (Yerel)', icon: Library, local: true },
];

function Sidebar({ activePage, setActivePage }) {
  const { chats, fetchChats, currentChatId, fetchChatImages, createNewChat, backendOnline } =
    useAiStore();

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  const handleChatClick = (chatId) => {
    setActivePage('generate');
    fetchChatImages(chatId);
  };

  const handleNewChat = async () => {
    setActivePage('generate');
    await createNewChat('Yeni Tasarım Oturumu');
  };

  return (
    <div className="sidebar">
      <h2 className="logo">AI Studio</h2>

      <nav className="nav-menu">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={activePage === item.id ? 'active' : ''}
              onClick={() => setActivePage(item.id)}
            >
              <Icon size={20} />
              {item.label}
              {item.local && <Cpu size={13} className="local-badge" />}
            </button>
          );
        })}
      </nav>

      {!backendOnline && (
        <p className="backend-note">
          Yerel Python backend'i bulunamadı. "Görsel Üret" ve "Koleksiyon" yalnızca
          <code> uvicorn main:app --port 8000</code> çalışırken aktif olur. Diğer sekmeler tamamen
          tarayıcında çalışır.
        </p>
      )}

      {backendOnline && activePage === 'generate' && (
        <>
          <hr className="divider" />
          <div className="chat-history-section">
            <button className="new-chat-btn" onClick={handleNewChat}>
              <MessageSquarePlus size={20} /> Yeni Oturum
            </button>
            <div className="chat-list">
              {chats.map((chat) => (
                <button
                  key={chat.id}
                  className={`chat-item ${currentChatId === chat.id ? 'active-chat' : ''}`}
                  onClick={() => handleChatClick(chat.id)}
                >
                  <MessageSquare size={16} />
                  <span className="chat-title">{chat.title}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Sidebar;
