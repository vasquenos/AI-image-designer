import { create } from 'zustand';
import axios from 'axios';

// Backend Python sunucumuzun adresi
const API_BASE_URL = 'http://localhost:8000/api';

export const useAiStore = create((set, get) => ({
  // --- STATE (EYALET) DEĞİŞKENLERİ ---
  chats: [],             // Sol menüdeki sohbet/oturum listesi
  currentChatId: null,   // Şu an aktif olan odanın ID'si
  currentImages: [],     // Aktif odada üretilmiş resimler
  collection: [],        // Tüm galerideki resimler
  loading: false,        // API isteği atıldığında arayüzü bekletmek için
  error: null,
  backendOnline: false,  // Yerel Python backend'i çalışıyor mu?

  // --- ACTIONS (EYLEMLER) ---

  // 1. Veritabanından tüm geçmiş sohbet başlıklarını çeker
  fetchChats: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/chats`);
      set({ chats: response.data, backendOnline: true });
    } catch {
      set({ error: 'Sohbet geçmişi çekilemedi.', backendOnline: false });
    }
  },

  // 2. Yeni bir sohbet odası (Tasarım Oturumu) açar
  createNewChat: async (title = 'Yeni Tasarım Oturumu') => {
    try {
      const response = await axios.post(`${API_BASE_URL}/chats`, { title });
      set((state) => ({
        chats: [response.data, ...state.chats], // Yeni odayı en başa ekle
        currentChatId: response.data.id,
        currentImages: [] // Yeni oda olduğu için tuvali temizle
      }));
      return response.data.id;
    } catch {
      set({ error: 'Yeni oturum başlatılamadı.' });
    }
  },

  // 3. Sol menüden bir sohbete tıklandığında o odanın resimlerini getirir
  fetchChatImages: async (chatId) => {
    try {
      set({ currentChatId: chatId, loading: true });
      const response = await axios.get(`${API_BASE_URL}/chats/${chatId}/images`);
      set({ currentImages: response.data, loading: false });
    } catch {
      set({ error: 'Görseller yüklenemedi.', loading: false });
    }
  },

  // 4. Koleksiyon sekmesi için bugüne kadar üretilen tüm resimleri getirir
  fetchCollection: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/collection`);
      set({ collection: response.data, backendOnline: true });
    } catch {
      set({ error: 'Koleksiyon yüklenemedi.', backendOnline: false });
    }
  },

  // 5. Python sunucusuna prompt gönderir ve ekran kartında resmi çizdirir
  generateImage: async (prompt) => {
    let chatId = get().currentChatId;
    
    // Kullanıcı hiçbir odaya girmeden direkt resim üret dediyse, otomatik oda aç
    if (!chatId) {
      chatId = await get().createNewChat(prompt.substring(0, 20) + '...');
    }

    try {
      set({ loading: true, error: null });
      const response = await axios.post(`${API_BASE_URL}/generate`, {
        prompt: prompt,
        chat_id: chatId
      });

      if (response.data.success) {
        // Üretilen şaheseri o anki tuvale ekle (Sayfa yenilemeye gerek kalmadan)
        set((state) => ({
          currentImages: [...state.currentImages, response.data],
          loading: false
        }));
      }
    } catch {
      set({ error: 'Yapay zeka motorunda bir hata oluştu.', loading: false });
    }
  }
}));