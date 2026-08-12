import { useEffect } from 'react';
import { useAiStore } from '../store/useAiStore';
import { Library, Cpu } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8000';

function Collection() {
  const { collection, fetchCollection, backendOnline } = useAiStore();

  useEffect(() => {
    if (backendOnline) fetchCollection();
  }, [backendOnline, fetchCollection]);

  if (!backendOnline) {
    return (
      <div className="local-only-panel">
        <div className="local-only-icon">
          <Cpu size={44} />
        </div>
        <h2>Koleksiyon Albümü (Yerel)</h2>
        <p>
          Koleksiyon, yerel görsel üretim motorunun ürettiği görselleri saklar. Demo sunucusunda
          kapalıdır; yalnızca bilgisayarında backend çalışırken kullanılabilir.
        </p>
        <p>
          Tasarım stüdyosunda yaptığın işler tarayıcında kalır ve istediğin zaman PNG/WebP olarak
          indirilir — sunucuya yüklenmez.
        </p>
      </div>
    );
  }

  return (
    <div className="generator-container">
      <div className="generator-header">
        <h2>Koleksiyon Albümü</h2>
        <p>Bugüne kadar ürettiğin tüm görseller burada arşivleniyor.</p>
      </div>

      {collection.length === 0 ? (
        <div className="empty-state">
          <Library size={48} className="empty-icon" />
          <p>Henüz üretilmiş bir görsel yok. "Görsel Üret" sekmesinden başlayabilirsin.</p>
        </div>
      ) : (
        <div className="image-grid">
          {collection.map((img) => (
            <div key={img.id} className="image-card">
              <img src={`${API_BASE_URL}${img.image_path}`} alt={img.prompt} />
              <div className="image-prompt">{img.prompt}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Collection;
