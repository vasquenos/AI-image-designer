# AI Image Designer Stüdyosu

Tarayıcıda çalışan, tamamen ücretsiz ve key'siz bir **AI görüntü düzenleme & tasarım aracı**. Bilgisayarınızı zorlamaz; tüm ağır işlemler tarayıcıda (WebAssembly + Web API) gerçekleşir.

## Özellikler

| Sekme | Ne Yapar? |
|---|---|
| **Tasarım Stüdyosu** | Katman bazlı görsel düzenleme. Görsel ekle, taşı, boyutlandır, döndür, katmanları sırala. **Tek tıkla AI nesne seçme & arka plan kaldırma** (tarayıcı içi yapay zeka, sunucusuz). Seçimi yeni katmana çevir, kompozisyonu PNG/WebP olarak dışa aktar. |
| **Format Dönüştürücü** | PNG, JPG, WebP, GIF, BMP, ICO, PDF arası dönüşüm. Toplu (batch) dönüşüm ve ZIP olarak indirme. Kalite ayarı (JPG/WebP). |
| **AI Asistan** | Jarvis/Siri tarzı animasyonlu asistan objesi (dinlerken, düşünürken, yazarken farklı şekillere bürünür). Sesli komut desteği (Web Speech API). Detaylı konsept tasarım promptları üretir. |
| **Görsel Üret (Yerel)** | Yerel Python backend'i çalışıyorsa Stable Diffusion ile görsel üretir (isteğe bağlı, demo'da kapalı). |

## Mimari

- **Frontend (Vite + React 19):** Tüm düzenleme, dönüştürme, AI nesne seçme ve prompt üretimi **tarayıcıda** çalışır. Bu yüzden demo'da backend gerektirmez ve veritabanı/uyku sorunu yoktur.
  - `@imgly/background-removal` → arka plan kaldırma / nesne seçme (ONNX + WebAssembly, model ilk kullanımda indirilir)
  - `konva` + `react-konva` → katman bazlı tuval
  - `pdf-lib`, `jszip`, `gifenc` → format dönüşümü
  - Web Speech API → asistanın dinlemesi ve konuşması
- **Backend (FastAPI + SQLite + diffusers):** Yerel kullanım için. Model isteğe bağlı (lazy) yüklenir, böylece API saniyeler içinde açılır.

## Yerel Geliştirme

```bash
# 1. Backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# 2. Frontend
cd frontend
npm install
npm run dev
```

Tarayıcıda `http://localhost:5173` adresini aç.

## Demo / Yayınlama

**Canlı demo:** https://frontend-omega-lovat-0i6e3etpvf.vercel.app (Vercel)
Yedek (Cloudflare Pages): https://ai-studio-7jz.pages.dev — *not: bazı ISP'ler `pages.dev` alanını DNS düzeyinde filtreler; böyle bir sorun yaşarsan Vercel adresini kullan.*

Frontend tamamen statiktir; aşağıdaki ücretsiz platformlardan birine tek komutla yayınlayabilirsiniz. Hepsi **uykusuz** (sleep yok) ve sınırsız istek sunar:

```bash
# Cloudflare Pages (önerilir - ücretsiz, uykusuz, ücretsiz custom domain desteği)
cd frontend
npm run build
npx wrangler login          # tarayıcıda bir kez giriş yap
npx wrangler pages project create ai-studio --production-branch=main
npx wrangler pages deploy dist --project-name=ai-studio

# Alternatif: Vercel (ücretsiz, uykusuz)
cd frontend
npm i -g vercel
vercel --prod

# Alternatif: Netlify (ücretsiz statik)
```

> Not: Demo'daki "Görsel Üret (Yerel)" ve "Koleksiyon" sekmeleri Python backend'i gerektirdiği için
> statik demo'da bilgilendirme gösterir; backend yerel çalışırken aktif olurlar.
> AI Asistan'ın "Çevrimiçi AI" modu Pollinations (ücretsiz, anahtarsız) kullanır.
> Arka plan kaldırma modeli (ONNX + WASM) tarayıcıda çalışır ve ilk kullanımda otomatik indirilir.

## Yerel Backend'i Kullanma (Opsiyonel)

Statik demo'da "Görsel Üret (Yerel)" sekmesi bir bilgilendirme gösterir. Eğer aynı makinede
`uvicorn main:app --port 8000` çalıştırırsanız, bu sekme tam işlevsel hale gelir (diffusers ile görsel üretimi,
sohbet odaları, koleksiyon).
