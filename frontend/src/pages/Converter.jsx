import { useRef, useState } from 'react';
import JSZip from 'jszip';
import { Upload, X, Loader2, FileDown, RefreshCw, Trash2, FileImage } from 'lucide-react';
import {
  fileToDataUrl,
  convertImage,
  imagesToPdf,
  downloadBlob,
  extFromName,
} from '../utils/imageUtils';

const TARGETS = [
  { id: 'png', name: 'PNG', note: 'Kayıpsız, şeffaflık korunur' },
  { id: 'jpg', name: 'JPG', note: 'Sıkıştırmalı, beyaz arka plan' },
  { id: 'webp', name: 'WebP', note: 'Modern, küçük boyut' },
  { id: 'gif', name: 'GIF', note: 'Animasyon destekli' },
  { id: 'bmp', name: 'BMP', note: 'Sıkıştırmasız bitmap' },
  { id: 'ico', name: 'ICO', note: 'Windows simgesi' },
  { id: 'pdf', name: 'PDF', note: 'Sayfa/kitap olarak birleştir' },
];

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function Converter() {
  const [files, setFiles] = useState([]);
  const [target, setTarget] = useState('png');
  const [quality, setQuality] = useState(0.92);
  const [bg, setBg] = useState('#ffffff');
  const [converting, setConverting] = useState(false);
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);

  const fileRef = useRef(null);

  const addFiles = async (fileList) => {
    const incoming = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    const loaded = [];
    for (const file of incoming) {
      const dataUrl = await fileToDataUrl(file);
      loaded.push({ name: file.name, dataUrl, size: file.size, ext: extFromName(file.name) });
    }
    setFiles((prev) => [...prev, ...loaded]);
    setResult(null);
  };

  const removeFile = (idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setResult(null);
  };

  const needsQuality = target === 'jpg' || target === 'webp';
  const needsBg = target === 'jpg' || target === 'bmp';

  const runConvert = async () => {
    if (files.length === 0 || converting) return;
    setConverting(true);
    setResult(null);
    setProgress(0);
    try {
      if (target === 'pdf') {
        const blob = await imagesToPdf(files.map((f) => f.dataUrl));
        const name = files.length === 1 ? files[0].name.replace(/\.[^.]+$/, '') + '.pdf' : 'birlesik.pdf';
        downloadBlob(blob, name);
        setResult({ message: `${files.length} görsel PDF olarak indirildi.`, count: files.length });
      } else {
        const converted = [];
        for (let i = 0; i < files.length; i++) {
          const f = files[i];
          const blob = await convertImage(f.dataUrl, target, { quality, bg });
          converted.push({ name: f.name.replace(/\.[^.]+$/, '') + '.' + target, blob });
          setProgress(Math.round(((i + 1) / files.length) * 100));
        }

        if (converted.length === 1) {
          downloadBlob(converted[0].blob, converted[0].name);
          setResult({ message: `${converted[0].name} indirildi.`, count: 1 });
        } else {
          const zip = new JSZip();
          converted.forEach((c) => zip.file(c.name, c.blob));
          const zipBlob = await zip.generateAsync({ type: 'blob' });
          downloadBlob(zipBlob, 'donusturulen.zip');
          setResult({
            message: `${converted.length} görsel ${target.toUpperCase()} olarak dönüştürüldü ve ZIP olarak indirildi.`,
            count: converted.length,
          });
        }
      }
    } catch (err) {
      console.error(err);
      alert('Dönüşüm başarısız oldu. ' + (err.message || ''));
    } finally {
      setConverting(false);
      setProgress(null);
    }
  };

  return (
    <div className="converter-page">
      <div className="converter-header">
        <h2>Format Dönüştürücü</h2>
        <p>PNG, JPG, WebP, GIF, BMP, ICO ve PDF arasında tek veya toplu dönüşüm yap.</p>
      </div>

      <div className="converter-body">
        <div
          className={`dropzone ${files.length ? 'has-files' : ''}`}
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            addFiles(e.dataTransfer.files);
          }}
        >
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
          <Upload size={34} />
          <p>Görselleri sürükle ya da tıklayıp seç</p>
          <span>Birden fazla dosya seçebilirsin (toplu dönüşüm)</span>
        </div>

        {files.length > 0 && (
          <div className="file-list">
            {files.map((f, idx) => (
              <div key={idx} className="file-row">
                <img src={f.dataUrl} alt={f.name} />
                <div className="file-info">
                  <span className="file-name">{f.name}</span>
                  <span className="file-meta">
                    {f.ext ? f.ext.toUpperCase() : '?'} · {formatBytes(f.size)}
                  </span>
                </div>
                <button className="file-remove" onClick={() => removeFile(idx)} title="Kaldır">
                  <X size={15} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="convert-options">
          <div className="target-grid">
            {TARGETS.map((t) => (
              <button
                key={t.id}
                className={`target-card ${target === t.id ? 'active' : ''}`}
                onClick={() => setTarget(t.id)}
              >
                <span className="target-id">{t.name}</span>
                <span className="target-note">{t.note}</span>
              </button>
            ))}
          </div>

          {needsQuality && (
            <label className="option-row">
              <span>
                Kalite: <b>{Math.round(quality * 100)}%</b>
              </span>
              <input
                type="range"
                min="0.5"
                max="1"
                step="0.01"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
              />
            </label>
          )}

          {needsBg && (
            <label className="option-row">
              <span>Arka plan rengi (şeffaflık yerine):</span>
              <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} />
              <code className="bg-code">{bg}</code>
            </label>
          )}

          <button
            className="convert-btn"
            onClick={runConvert}
            disabled={files.length === 0 || converting}
          >
            {converting ? (
              <>
                <Loader2 size={18} className="spin" />
                {progress !== null ? `Dönüştürülüyor %${progress}` : 'Dönüştürülüyor...'}
              </>
            ) : (
              <>
                <RefreshCw size={18} />
                {files.length > 1 && target !== 'pdf'
                  ? `${files.length} görseli ${target.toUpperCase()}'ye çevir (ZIP)`
                  : `Dönüştür ve İndir`}
              </>
            )}
          </button>

          {result && (
            <div className="convert-result">
              <FileImage size={18} />
              <span>{result.message}</span>
              <button onClick={() => setResult(null)} title="Bildirimi kapat">
                <X size={14} />
              </button>
            </div>
          )}

          {files.length > 1 && (
            <button className="clear-files" onClick={() => setFiles([])}>
              <Trash2 size={15} /> Tümünü Kaldır
            </button>
          )}
        </div>
      </div>

      <div className="converter-foot">
        <FileDown size={16} />
        <span>
          Not: PDF dönüşümünde her görsel bir sayfa olur. ICO 16-256px arası çoklu boyut içerir.
          Tüm işlemler tarayıcında çalışır; görsellerin sunucuya yüklenmez.
        </span>
      </div>
    </div>
  );
}

export default Converter;
