import { useRef, useState, useEffect } from 'react';
import { Stage, Layer, Image as KonvaImage, Transformer } from 'react-konva';
import { removeBackground } from '@imgly/background-removal';
import {
  Plus,
  Scissors,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Download,
  Upload,
  Loader2,
  Layers as LayersIcon,
  Grid3x3,
  MousePointer2,
} from 'lucide-react';
import { fileToDataUrl, loadImage, downloadBlob } from '../utils/imageUtils';

let uid = 0;
const nextId = () => ++uid;

const BG_OPTIONS = [
  { id: 'checker', label: 'Şeffaf', value: '' },
  { id: 'white', label: 'Beyaz', value: '#ffffff' },
  { id: 'black', label: 'Siyah', value: '#000000' },
];

function DesignStudio() {
  const [layers, setLayers] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const [canvasBg, setCanvasBg] = useState('');

  const stageRef = useRef(null);
  const trRef = useRef(null);
  const containerRef = useRef(null);
  const fileRef = useRef(null);
  const [stageSize, setStageSize] = useState({ width: 900, height: 620 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      setStageSize({ width: Math.max(300, rect.width), height: Math.max(300, rect.height) });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const node = selectedId ? stageRef.current?.findOne(`#layer-${selectedId}`) : null;
    if (trRef.current) {
      trRef.current.nodes(node ? [node] : []);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [selectedId, layers.length]);

  const selectedLayer = layers.find((l) => l.id === selectedId) || null;

  const addFiles = async (fileList) => {
    for (const file of Array.from(fileList)) {
      const dataUrl = await fileToDataUrl(file);
      const img = await loadImage(dataUrl);
      const fit = Math.min(1, 500 / img.naturalWidth, 460 / img.naturalHeight);
      const layer = {
        id: nextId(),
        name: file.name || `Görsel ${nextId()}`,
        img,
        x: 40 + Math.min(120, layers.length * 30),
        y: 40 + Math.min(120, layers.length * 24),
        width: Math.round(img.naturalWidth * fit),
        height: Math.round(img.naturalHeight * fit),
        rotation: 0,
        visible: true,
        opacity: 1,
      };
      setLayers((prev) => [...prev, layer]);
      setSelectedId(layer.id);
    }
  };

  const updateLayer = (id, patch) => {
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const handleDragEnd = (e, id) => {
    updateLayer(id, { x: e.target.x(), y: e.target.y() });
  };

  const handleTransformEnd = (e, id) => {
    const node = e.target;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    node.scaleX(1);
    node.scaleY(1);
    updateLayer(id, {
      x: node.x(),
      y: node.y(),
      width: Math.max(1, Math.round(node.width() * scaleX)),
      height: Math.max(1, Math.round(node.height() * scaleY)),
      rotation: node.rotation(),
    });
  };

  const removeLayer = (id) => {
    setLayers((prev) => prev.filter((l) => l.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const duplicateLayer = (id) => {
    const src = layers.find((l) => l.id === id);
    if (!src) return;
    const copy = { ...src, id: nextId(), name: src.name + ' (kopya)', x: src.x + 20, y: src.y + 20 };
    setLayers((prev) => [...prev, copy]);
    setSelectedId(copy.id);
  };

  const moveLayer = (id, dir) => {
    setLayers((prev) => {
      const idx = prev.findIndex((l) => l.id === id);
      const to = idx + dir;
      if (idx < 0 || to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[to]] = [next[to], next[idx]];
      return next;
    });
  };

  const removeBackgroundFromSelected = async () => {
    if (!selectedLayer || busy) return;
    setBusy(true);
    setProgress(0);
    try {
      const blob = await removeBackground(selectedLayer.img.src, {
        progress: (key, current, total) => {
          if (total > 0) setProgress(Math.min(99, Math.round((current / total) * 100)));
        },
      });
      setProgress(100);
      const url = URL.createObjectURL(blob);
      const img = await loadImage(url);
      const scale = Math.min(
        selectedLayer.width / img.naturalWidth,
        selectedLayer.height / img.naturalHeight
      );
      const cut = {
        id: nextId(),
        name: selectedLayer.name + ' (nesne)',
        img,
        x: selectedLayer.x,
        y: selectedLayer.y,
        width: Math.max(1, Math.round(img.naturalWidth * scale)),
        height: Math.max(1, Math.round(img.naturalHeight * scale)),
        rotation: selectedLayer.rotation,
        visible: true,
        opacity: 1,
      };
      setLayers((prev) => [...prev, cut]);
      setSelectedId(cut.id);
    } catch (err) {
      console.error(err);
      alert('Arka plan kaldırılamadı. Model indirilemedi veya görsel geçersiz.');
    } finally {
      setBusy(false);
      setTimeout(() => setProgress(null), 400);
    }
  };

  const exportImage = async (format) => {
    if (!stageRef.current || layers.length === 0) return;
    const stageCanvas = stageRef.current.toCanvas();
    const out = document.createElement('canvas');
    out.width = stageCanvas.width;
    out.height = stageCanvas.height;
    const ctx = out.getContext('2d');
    if (canvasBg) {
      ctx.fillStyle = canvasBg;
      ctx.fillRect(0, 0, out.width, out.height);
    }
    ctx.drawImage(stageCanvas, 0, 0);
    const blob = await new Promise((resolve, reject) =>
      out.toBlob((b) => (b ? resolve(b) : reject(new Error('Dışa aktarılamadı'))), `image/${format}`, 0.95)
    );
    downloadBlob(blob, `tasarim-${Date.now()}.${format}`);
  };

  const clearCanvas = () => {
    setLayers([]);
    setSelectedId(null);
  };

  return (
    <div className="studio-page">
      <div className="studio-header">
        <h2>Tasarım Stüdyosu</h2>
        <p>Görsel ekle, katmanlar halinde düzenle, AI ile nesneyi seç &amp; arka planı kaldır.</p>
      </div>

      <div className="studio-toolbar">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <button className="tool-btn primary" onClick={() => fileRef.current?.click()}>
          <Upload size={16} /> Görsel Ekle
        </button>
        <button
          className="tool-btn ai"
          onClick={removeBackgroundFromSelected}
          disabled={!selectedLayer || busy}
          title="Seçili katmandaki nesneyi algıla ve arka planı kaldır"
        >
          {busy ? <Loader2 size={16} className="spin" /> : <Scissors size={16} />}
          {busy ? `Nesne Seçiliyor %${progress ?? 0}` : 'AI Nesne Seç & Arka Planı Kaldır'}
        </button>

        <div className="tool-divider" />

        <div className="bg-group">
          <Grid3x3 size={15} />
          {BG_OPTIONS.map((b) => (
            <button
              key={b.id}
              className={`bg-swatch ${canvasBg === b.value ? 'active' : ''}`}
              onClick={() => setCanvasBg(b.value)}
              title={`Tuval arka planı: ${b.label}`}
              style={b.value ? { background: b.value } : {}}
            />
          ))}
        </div>

        <div className="tool-divider" />

        <button
          className="tool-btn"
          onClick={() => duplicateLayer(selectedId)}
          disabled={!selectedLayer}
          title="Katmanı kopyala"
        >
          <Copy size={16} /> Kopyala
        </button>
        <button
          className="tool-btn danger"
          onClick={() => removeLayer(selectedId)}
          disabled={!selectedLayer}
          title="Katmanı sil"
        >
          <Trash2 size={16} /> Sil
        </button>

        <div className="tool-divider" />

        <button className="tool-btn export" onClick={() => exportImage('png')}>
          <Download size={16} /> PNG
        </button>
        <button className="tool-btn export" onClick={() => exportImage('webp')}>
          <Download size={16} /> WebP
        </button>
      </div>

      <div className="studio-workspace">
        <div className="canvas-pane">
          <div
            ref={containerRef}
            className={`studio-canvas ${canvasBg ? '' : 'checker'}`}
            style={canvasBg ? { backgroundColor: canvasBg } : {}}
          >
            <Stage
              ref={stageRef}
              width={stageSize.width}
              height={stageSize.height}
              onMouseDown={() => setSelectedId(null)}
              onTouchStart={() => setSelectedId(null)}
            >
              <Layer>
                {layers
                  .filter((l) => l.visible)
                  .map((l) => (
                    <KonvaImage
                      key={l.id}
                      id={`layer-${l.id}`}
                      image={l.img}
                      x={l.x}
                      y={l.y}
                      width={l.width}
                      height={l.height}
                      rotation={l.rotation}
                      opacity={l.opacity}
                      draggable
                      onClick={(e) => {
                        e.cancelBubble = true;
                        setSelectedId(l.id);
                      }}
                      onTap={(e) => {
                        e.cancelBubble = true;
                        setSelectedId(l.id);
                      }}
                      onDragEnd={(e) => handleDragEnd(e, l.id)}
                      onTransformEnd={(e) => handleTransformEnd(e, l.id)}
                    />
                  ))}
                <Transformer
                  ref={trRef}
                  rotateEnabled
                  anchorSize={9}
                  anchorCornerRadius={9}
                  borderStroke="#6366f1"
                  anchorStroke="#6366f1"
                  anchorFill="#ffffff"
                  boundBoxFunc={(oldBox, newBox) =>
                    newBox.width < 6 || newBox.height < 6 ? oldBox : newBox
                  }
                />
              </Layer>
            </Stage>

            {layers.length === 0 && (
              <div className="canvas-empty" onClick={() => fileRef.current?.click()}>
                <Plus size={40} />
                <p>Görsel eklemek için tıkla veya dosyaları buraya sürükle</p>
                <span>Katman ekle, taşı, boyutlandır, döndür ve AI ile arka planı kaldır</span>
              </div>
            )}
          </div>
        </div>

        <div className="layers-panel">
          <div className="layers-panel-head">
            <LayersIcon size={16} /> Katmanlar
            <span className="layer-count">{layers.length}</span>
          </div>
          {layers.length === 0 && (
            <div className="layers-empty">Henüz katman yok.</div>
          )}
          <div className="layers-list">
            {[...layers].reverse().map((l) => (
              <div
                key={l.id}
                className={`layer-row ${selectedId === l.id ? 'selected' : ''}`}
                onClick={() => setSelectedId(l.id)}
              >
                <button
                  className="layer-vis"
                  onClick={(e) => {
                    e.stopPropagation();
                    updateLayer(l.id, { visible: !l.visible });
                  }}
                  title={l.visible ? 'Gizle' : 'Göster'}
                >
                  {l.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
                <div className="layer-thumb">
                  {l.visible ? (
                    <img src={l.img.src} alt={l.name} />
                  ) : (
                    <MousePointer2 size={14} />
                  )}
                </div>
                <div className="layer-meta">
                  <span className="layer-name">{l.name}</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={Math.round(l.opacity * 100)}
                    onChange={(e) => {
                      e.stopPropagation();
                      updateLayer(l.id, { opacity: Number(e.target.value) / 100 });
                    }}
                    onClick={(e) => e.stopPropagation()}
                    title="Opaklık"
                  />
                </div>
                <div className="layer-actions">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      moveLayer(l.id, 1);
                    }}
                    title="Öne getir"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      moveLayer(l.id, -1);
                    }}
                    title="Arkaya al"
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      duplicateLayer(l.id);
                    }}
                    title="Kopyala"
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    className="danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeLayer(l.id);
                    }}
                    title="Sil"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button className="clear-btn" onClick={clearCanvas} disabled={layers.length === 0}>
            Tuvali Temizle
          </button>
        </div>
      </div>
    </div>
  );
}

export default DesignStudio;
