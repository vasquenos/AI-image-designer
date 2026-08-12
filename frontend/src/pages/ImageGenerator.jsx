import { useState } from 'react';
import { useAiStore } from '../store/useAiStore';
import { Wand2, Loader2, Cpu } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8000';

function ImageGenerator() {
  const [prompt, setPrompt] = useState('');
  const { generateImage, currentImages, loading, error, backendOnline } = useAiStore();

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim() || !backendOnline) return;
    await generateImage(prompt);
    setPrompt('');
  };

  if (!backendOnline) {
    return (
      <div className="local-only-panel">
        <div className="local-only-icon">
          <Cpu size={44} />
        </div>
        <h2>Görsel Üretim Motoru (Yerel)</h2>
        <p>
          Bu özellik bilgisayarında çalışan Python + Stable Diffusion motorunu kullanır. Demo
          sunucusunda görsel üretimi kapalıdır çünkü kaliteli modeller çok ağır ve her bilgisayar
          kaldıramaz.
        </p>
        <p>
          Kendi bilgisayarında açmak için proje klasöründe:
        </p>
        <pre>{`venv\\Scripts\\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000`}</pre>
        <p>
          Ardından bu sayfayı yenile; otomatik olarak bağlanır ve üretim tuvali açılır.
        </p>
      </div>
    );
  }

  return (
    <div className="generator-container">
      <div className="generator-header">
        <h2>Görsel Üretim Stüdyosu</h2>
        <p>Hayalindeki görseli kelimelerle tarif et, yapay zeka motoru saniyeler içinde çizsin.</p>
      </div>

      <form className="prompt-form" onSubmit={handleGenerate}>
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Örn: Siberpunk tarzında neon ışıklı bir sokakta yürüyen robot kedi..."
          disabled={loading}
        />
        <button type="submit" disabled={loading || !prompt.trim()}>
          {loading ? <Loader2 className="spin" size={20} /> : <Wand2 size={20} />}
          {loading ? 'Üretiliyor...' : 'Üret'}
        </button>
      </form>

      {error && <div className="error-message">{error}</div>}

      <div className="canvas-area">
        {currentImages.length === 0 && !loading ? (
          <div className="empty-state">
            <Wand2 size={48} className="empty-icon" />
            <p>Henüz bu oturumda bir görsel üretilmedi. Yukarıdan bir şeyler yazarak başla!</p>
          </div>
        ) : (
          <div className="image-grid">
            {currentImages.map((img) => (
              <div key={img.id} className="image-card">
                <img src={`${API_BASE_URL}${img.image_url}`} alt={img.prompt} />
                <div className="image-prompt">{img.prompt}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ImageGenerator;
