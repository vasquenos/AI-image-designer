import { GIFEncoder, quantize, applyPalette } from 'gifenc';
import { PDFDocument } from 'pdf-lib';

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Görsel yüklenemedi'));
    img.src = src;
  });
}

export function canvasToBlob(canvas, type, quality = 0.92) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error(`${type} dönüşümü başarısız oldu`));
    }, type, quality);
  });
}

export function dataUrlToBytes(dataUrl) {
  const base64 = dataUrl.split(',')[1];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

// --- BMP (24-bit) Kodlayıcı ---
export function encodeBmp(canvas, bg = '#ffffff') {
  const w = canvas.width;
  const h = canvas.height;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(canvas, 0, 0);
  const imgData = ctx.getImageData(0, 0, w, h);

  const rowBytes = ((w * 3 + 3) >> 2) << 2;
  const pixelBytes = rowBytes * h;
  const fileSize = 54 + pixelBytes;

  const buffer = new ArrayBuffer(fileSize);
  const dv = new DataView(buffer);

  dv.setUint8(0, 0x42); // B
  dv.setUint8(1, 0x4d); // M
  dv.setUint32(2, fileSize, true);
  dv.setUint32(6, 0, true);
  dv.setUint32(10, 54, true); // pixel data offset

  dv.setUint32(14, 40, true); // BITMAPINFOHEADER
  dv.setInt32(18, w, true);
  dv.setInt32(22, h, true);
  dv.setUint16(26, 1, true);
  dv.setUint16(28, 24, true);
  dv.setUint32(30, 0, true);
  dv.setUint32(34, pixelBytes, true);
  dv.setInt32(38, 2835, true);
  dv.setInt32(42, 2835, true);
  dv.setUint32(46, 0, true);
  dv.setUint32(50, 0, true);

  for (let y = 0; y < h; y++) {
    const rowOffset = 54 + (h - 1 - y) * rowBytes;
    for (let x = 0; x < w; x++) {
      const si = (y * w + x) * 4;
      const di = rowOffset + x * 3;
      dv.setUint8(di, imgData.data[si + 2]); // B
      dv.setUint8(di + 1, imgData.data[si + 1]); // G
      dv.setUint8(di + 2, imgData.data[si]); // R
    }
  }
  return new Blob([buffer], { type: 'image/bmp' });
}

// --- ICO Kodlayıcı (16-256px arası çoklu boyut, 32-bit BGRA) ---
function drawOnCanvas(img, size) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const scale = Math.min(size / img.width, size / img.height);
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
  return c;
}

export function encodeIco(img) {
  const maxSide = Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height);
  const sizes = [256, 128, 64, 48, 32, 24, 16].filter((s) => s <= maxSide);
  if (sizes.length === 0) sizes.push(16);

  const images = sizes.map((s) => drawOnCanvas(img, s));
  const headerSize = 6 + 16 * images.length;

  const parts = [];
  let offset = headerSize;
  let headerBytes = 0;

  const entryData = images.map((c) => {
    const w = c.width;
    const h = c.height;
    const ctx = c.getContext('2d');
    const rgba = ctx.getImageData(0, 0, w, h).data;

    const xor = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) {
      const srcRow = (h - 1 - y) * w * 4;
      const dstRow = y * w * 4;
      for (let x = 0; x < w; x++) {
        const si = srcRow + x * 4;
        const di = dstRow + x * 4;
        xor[di] = rgba[si + 2];
        xor[di + 1] = rgba[si + 1];
        xor[di + 2] = rgba[si];
        xor[di + 3] = rgba[si + 3];
      }
    }
    const andRowBytes = ((w + 31) >> 5) * 4;
    const and = new Uint8Array(andRowBytes * h);

    const bmpHeader = new ArrayBuffer(40);
    const bh = new DataView(bmpHeader);
    bh.setUint32(0, 40, true);
    bh.setInt32(4, w, true);
    bh.setInt32(8, h * 2, true);
    bh.setUint16(12, 1, true);
    bh.setUint16(14, 32, true);
    bh.setUint32(16, 0, true);
    bh.setUint32(20, xor.length + and.length, true);

    const imgData = new Uint8Array(bmpHeader.byteLength + xor.length + and.length);
    imgData.set(new Uint8Array(bmpHeader), 0);
    imgData.set(xor, 40);
    imgData.set(and, 40 + xor.length);

    const entry = { size: w, length: imgData.length, offset };
    offset += imgData.length;
    parts.push(imgData);
    headerBytes += imgData.length;
    return entry;
  });

  const total = headerSize + headerBytes;
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);

  dv.setUint16(0, 0, true);
  dv.setUint16(2, 1, true);
  dv.setUint16(4, entryData.length, true);

  entryData.forEach((e, i) => {
    const off = 6 + i * 16;
    dv.setUint8(off, e.size === 256 ? 0 : e.size);
    dv.setUint8(off + 1, e.size === 256 ? 0 : e.size);
    dv.setUint8(off + 2, 0);
    dv.setUint8(off + 3, 0);
    dv.setUint16(off + 4, 1, true);
    dv.setUint16(off + 6, 32, true);
    dv.setUint32(off + 8, e.length, true);
    dv.setUint32(off + 12, e.offset, true);
  });

  let cursor = headerSize;
  parts.forEach((p) => {
    out.set(p, cursor);
    cursor += p.length;
  });

  return new Blob([out.buffer], { type: 'image/x-icon' });
}

// --- GIF (gifenc) ---
export async function encodeGif(canvas) {
  const ctx = canvas.getContext('2d');
  const rgba = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const palette = quantize(rgba, 256);
  const index = applyPalette(rgba, palette);
  const gif = GIFEncoder();
  gif.writeFrame(index, canvas.width, canvas.height, { palette });
  gif.finish();
  return new Blob([gif.bytes()], { type: 'image/gif' });
}

// --- PDF (pdf-lib) ---
export async function imagesToPdf(items) {
  const doc = await PDFDocument.create();
  for (const item of items) {
    let dataUrl = item.dataUrl;
    const mime = dataUrl.split(';')[0].split(':')[1];
    let bytes = dataUrlToBytes(dataUrl);
    let img;
    if (mime === 'image/png') {
      img = await doc.embedPng(bytes);
    } else if (mime === 'image/jpeg') {
      img = await doc.embedJpg(bytes);
    } else {
      const el = await loadImage(dataUrl);
      const c = document.createElement('canvas');
      c.width = el.naturalWidth;
      c.height = el.naturalHeight;
      c.getContext('2d').drawImage(el, 0, 0);
      dataUrl = c.toDataURL('image/png');
      bytes = dataUrlToBytes(dataUrl);
      img = await doc.embedPng(bytes);
    }
    const page = doc.addPage([img.width, img.height]);
    page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
  }
  const pdfBytes = await doc.save();
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

// --- Genel dönüştürücü ---
export async function convertImage(dataUrl, target, options = {}) {
  const { quality = 0.92, bg = '#ffffff' } = options;
  const img = await loadImage(dataUrl);

  if (target === 'ico') return encodeIco(img);

  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');

  if (target === 'jpg' || target === 'bmp') {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0);

  switch (target) {
    case 'png':
      return canvasToBlob(canvas, 'image/png');
    case 'jpg':
      return canvasToBlob(canvas, 'image/jpeg', quality);
    case 'webp':
      return canvasToBlob(canvas, 'image/webp', quality);
    case 'bmp':
      return encodeBmp(canvas, bg);
    case 'gif':
      return encodeGif(canvas);
    default:
      throw new Error('Bilinmeyen format: ' + target);
  }
}

export function mimeToExt(mime) {
  const map = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'image/bmp': 'bmp',
    'image/x-icon': 'ico',
  };
  return map[mime] || 'png';
}

export function extFromName(name) {
  const ext = name.split('.').pop().toLowerCase();
  const map = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'ico'];
  return map.includes(ext) ? (ext === 'jpeg' ? 'jpg' : ext) : null;
}
