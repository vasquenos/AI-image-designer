import { useRef, useState, useEffect, useCallback } from 'react';
import AssistantOrb from '../components/AssistantOrb';
import { generateReply, buildPrompt, CATEGORIES, STYLES, MOODS, LIGHTINGS, CAMERAS } from '../utils/promptEngine';
import { Mic, Square, Volume2, Send, Copy, Check, Sparkles, Trash2, Cpu, Globe, Wand2, SlidersHorizontal } from 'lucide-react';

const SUGGESTIONS = [
  'Siberpunk bir albüm kapağı konsepti üret',
  'Minimalist ve lüks his veren logo fikri öner',
  'Bir kahve kutusu ambalajı tasarla',
  'Hangi renk paletini kullanmalıyım?',
];

function streamText(text, onChunk, onDone) {
  let i = 0;
  const chunk = 3;
  const id = setInterval(() => {
    i += chunk;
    onChunk(text.slice(0, i));
    if (i >= text.length) {
      clearInterval(id);
      onDone();
    }
  }, 28);
  return () => clearInterval(id);
}

function AIAssistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [orbState, setOrbState] = useState('idle');
  const [online, setOnline] = useState(false);
  const [listening, setListening] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builder, setBuilder] = useState({
    category: 'concept',
    subject: '',
    style: '',
    mood: '',
    colors: '',
    lighting: '',
    camera: '',
    composition: '',
    detail: '',
    negative: '',
  });

  const recognitionRef = useRef(null);
  const streamStopRef = useRef(null);
  const chatEndRef = useRef(null);
  const inputRef = useRef('');
  const messagesRef = useRef([]);

  useEffect(() => {
    messagesRef.current = messages;
  });

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    return () => {
      if (streamStopRef.current) streamStopRef.current();
      window.speechSynthesis?.cancel();
    };
  }, []);

  const sendMessage = useCallback(
    async (rawText) => {
      const text = rawText.trim();
      if (!text || orbState === 'working' || orbState === 'writing') return;

      setMessages((prev) => [...prev, { id: Date.now(), role: 'user', text }]);
      setOrbState('working');

      const reply = await generateReply(text, messagesRef.current, online);

      const msgId = Date.now() + 1;
      setMessages((prev) => [...prev, { id: msgId, role: 'assistant', text: '', online: reply.online, isPrompt: reply.isPrompt }]);
      setOrbState('writing');

      const stop = streamText(
        reply.text,
        (partial) => {
          setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, text: partial } : m)));
        },
        () => {
          setOrbState('idle');
          streamStopRef.current = null;
        }
      );
      streamStopRef.current = stop;
    },
    [online, orbState]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
    setInput('');
  };

  // ---- Sesli Dinleme (Web Speech API) ----
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const canListen = Boolean(SpeechRecognition);

  const startListening = () => {
    if (!canListen || listening) return;
    const SR = SpeechRecognition;
    const rec = new SR();
    rec.lang = 'tr-TR';
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    let gotText = false;
    rec.onstart = () => {
      setListening(true);
      setOrbState('listening');
    };
    rec.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0].transcript)
        .join('');
      if (transcript.trim()) {
        gotText = true;
        inputRef.current = transcript;
        setInput(transcript);
      }
    };
    rec.onerror = () => {
      setListening(false);
      setOrbState('idle');
    };
    rec.onend = () => {
      setListening(false);
      setOrbState('idle');
      if (gotText) {
        sendMessage(inputRef.current || '');
      }
    };
    recognitionRef.current = rec;
    rec.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
  };

  // ---- Sesli Okuma ----
  const speakLast = () => {
    const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant' && m.text);
    if (!lastAssistant) return;
    window.speechSynthesis?.cancel();
    const utter = new SpeechSynthesisUtterance(lastAssistant.text.replace(/[*`#_]/g, ''));
    utter.lang = 'tr-TR';
    const trVoice = window.speechSynthesis
      ?.getVoices()
      .find((v) => v.lang.toLowerCase().startsWith('tr'));
    if (trVoice) utter.voice = trVoice;
    utter.rate = 0.95;
    utter.onstart = () => setOrbState('speaking');
    utter.onend = () => setOrbState('idle');
    utter.onerror = () => setOrbState('idle');
    window.speechSynthesis.speak(utter);
  };

  const copyText = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Panoya yazılamadıysa görmezden gel
    }
  };

  // ---- Prompt Mimarı ----
  const generateStructured = () => {
    const result = buildPrompt(builder.category, builder);
    const msgId = Date.now() + 2;
    setMessages((prev) => [
      ...prev,
      {
        id: msgId,
        role: 'assistant',
        text: `Kategori: **${result.category}**\n\n${result.prompt}`,
        isPrompt: true,
      },
    ]);
    setOrbState('working');
    setTimeout(() => setOrbState('idle'), 500);
  };

  const setBuilderField = (key) => (e) => setBuilder((b) => ({ ...b, [key]: e.target.value }));

  return (
    <div className="assistant-container">
      <div className="assistant-top">
        <div className="assistant-panel orb-panel">
          <AssistantOrb state={orbState} size={190} />
          <div className="orb-status">
            <span className={`status-dot ${orbState}`} />
            {orbState === 'idle' && 'Hazır - dinliyorum'}
            {orbState === 'listening' && 'Dinliyorum...'}
            {orbState === 'working' && 'Düşünüyorum...'}
            {orbState === 'writing' && 'Yazıyorum...'}
            {orbState === 'speaking' && 'Konuşuyorum...'}
          </div>

          <div className="assistant-actions">
            <button
              className={`action-btn ${listening ? 'listening' : ''}`}
              onClick={listening ? stopListening : startListening}
              disabled={!canListen}
              title={canListen ? 'Mikrofonla konuş (TR)' : 'Bu tarayıcı sesli dinlemeyi desteklemiyor'}
            >
              {listening ? <Square size={18} /> : <Mic size={18} />}
            </button>
            <button className="action-btn" onClick={speakLast} title="Son cevabı sesli okumak">
              <Volume2 size={18} />
            </button>
            <button className="action-btn" onClick={() => setMessages([])} title="Sohbeti temizle">
              <Trash2 size={18} />
            </button>
          </div>

          <div className="mode-toggle">
            <button className={!online ? 'active' : ''} onClick={() => setOnline(false)} title="Çevrimdışı, key'siz yerel motor">
              <Cpu size={14} /> Yerel Motor
            </button>
            <button className={online ? 'active' : ''} onClick={() => setOnline(true)} title="Pollinations AI ile sohbet (ücretsiz, anahtar gerektirmez)">
              <Globe size={14} /> Çevrimiçi AI
            </button>
          </div>
          <p className="mode-note">
            {online
              ? 'Çevrimiçi mod: sohbet, Pollinations AI ile canlı işlenir. Bağlantı yoksa otomatik yerel motora döner.'
              : 'Yerel mod: tüm yanıtlar tarayıcında üretilir, internet gerekmez, anahtar yok.'}
          </p>
        </div>

        <div className="assistant-panel chat-panel">
          <div className="chat-header">
            <h3>Konsept Asistan</h3>
            <button className="link-btn" onClick={() => setBuilderOpen((v) => !v)}>
              <SlidersHorizontal size={16} /> Prompt Mimarı
            </button>
          </div>

          {builderOpen && (
            <div className="builder-panel">
              <div className="builder-grid">
                <label>
                  Kategori
                  <select value={builder.category} onChange={setBuilderField('category')}>
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="span-2">
                  Ana konu / tema
                  <input
                    type="text"
                    value={builder.subject}
                    onChange={setBuilderField('subject')}
                    placeholder="Örn: yağmurlu sokakta neon yansımalı kedi"
                  />
                </label>
                <label>
                  Stil
                  <select value={builder.style} onChange={setBuilderField('style')}>
                    <option value="">Otomatik seç</option>
                    {STYLES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Ruh hali
                  <select value={builder.mood} onChange={setBuilderField('mood')}>
                    <option value="">Otomatik seç</option>
                    {MOODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Işıklandırma
                  <select value={builder.lighting} onChange={setBuilderField('lighting')}>
                    <option value="">Otomatik seç</option>
                    {LIGHTINGS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Kamera açısı
                  <select value={builder.camera} onChange={setBuilderField('camera')}>
                    <option value="">Otomatik seç</option>
                    {CAMERAS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Renk paleti
                  <input
                    type="text"
                    value={builder.colors}
                    onChange={setBuilderField('colors')}
                    placeholder="Örn: lacivert, camgöbeği, neon yeşili"
                  />
                </label>
                <label className="span-2">
                  Kompozisyon / ekstra detaylar
                  <input
                    type="text"
                    value={builder.composition}
                    onChange={setBuilderField('composition')}
                    placeholder="Örn: özne solda, bol negatif alan, perspektif"
                  />
                </label>
                <label className="span-2">
                  Negatif prompt (istenmeyenler)
                  <input
                    type="text"
                    value={builder.negative}
                    onChange={setBuilderField('negative')}
                    placeholder="Örn: bulanık, bozuk oranlar, watermark"
                  />
                </label>
              </div>
              <button className="generate-btn" onClick={generateStructured}>
                <Wand2 size={18} /> Detaylı Prompt Üret
              </button>
            </div>
          )}

          <div className="chat-log">
            {messages.length === 0 && (
              <div className="chat-empty">
                <Sparkles size={40} className="empty-icon" />
                <p>Bir fikrini söyle, ben sana stil, renk ve kopyalamaya hazır konsept promptu çıkarayım.</p>
                <div className="suggestions">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => sendMessage(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <div key={m.id} className={`msg ${m.role}`}>
                <div className="msg-bubble">
                  {m.text && <div className="msg-text">{m.text}</div>}
                  {m.online && m.role === 'assistant' && <span className="msg-online">Çevrimiçi AI</span>}
                  {m.isPrompt && (
                    <div className="prompt-actions">
                      <button onClick={() => copyText(m.text, m.id)}>
                        {copiedId === m.id ? <Check size={14} /> : <Copy size={14} />}
                        {copiedId === m.id ? 'Kopyalandı' : 'Promptu Kopyala'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <form className="chat-input-form" onSubmit={handleSubmit}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Örn: çikolata kutusu ambalajı, fütüristik ve şık"
              disabled={orbState === 'working' || orbState === 'writing'}
            />
            <button type="submit" disabled={!input.trim() || orbState === 'working' || orbState === 'writing'}>
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AIAssistant;
