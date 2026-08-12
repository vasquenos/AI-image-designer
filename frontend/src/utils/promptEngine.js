// =====================================================================
//  AI ASİSTAN PROMPT MİMARISI
//  Tasarımcılar için detaylı, profesyonel konsept promptları üretir.
//  Yerel (key'siz, çevrimdışı) motor + isteğe bağlı çevrimiçi (Pollinations) destek.
// =====================================================================

export const CATEGORIES = [
  { id: 'emote', name: 'Emote / İkon', hint: 'Steam emote, uygulama ikonu, avatar, sticker' },
  { id: 'concept', name: 'Konsept Sanat', hint: 'Oyun/film ortamı, atmosferik sahne' },
  { id: 'product', name: 'Ürün Tasarımı', hint: 'Ürün, mockup, ürün fotoğrafı' },
  { id: 'logo', name: 'Logo / Marka', hint: 'Marka kimliği, amblem, monogram' },
  { id: 'poster', name: 'Poster / Afiş', hint: 'Etkinlik, film, tanıtım afişi' },
  { id: 'character', name: 'Karakter Tasarımı', hint: 'Oyun karakteri, portre, avatar' },
  { id: 'cover', name: 'Kapak Tasarımı', hint: 'Albüm kapak, kitap kapağı, dergi kapağı' },
  { id: 'illustration', name: 'İllüstrasyon', hint: 'Kitap resimleme, sanatsal çizim' },
  { id: 'ui', name: 'UI / Arayüz', hint: 'Web/app arayüz tasarımı, landing page' },
  { id: 'social', name: 'Sosyal Medya', hint: 'Instagram/post görseli, banner' },
  { id: 'packaging', name: 'Ambalaj Tasarımı', hint: 'Kutu, etiket, ambalaj' },
];

export const STYLES = [
  'Siberpunk / Neon',
  'Fütüristik / Sci-Fi',
  'Minimalist / Yalın',
  'Vintage / Retro',
  'Gerçekçi / Fotorealistik',
  'İzometrik 3D',
  'Flat Design (Düz Tasarım)',
  'Dijital Yağlı Boya',
  'Çizgi Roman / Konsept Çizim',
  'Lo-fi / Analog',
  'Pastel / Yumuşak',
  'Karanlık / Melankolik',
  'Altın / Lüks / Premium',
  'Doğal / Organik',
];

export const MOODS = [
  'Dramatik ve güçlü',
  'Huzurlu ve sakin',
  'Gizemli ve merak uyandırıcı',
  'Neşeli ve enerjik',
  'Soğuk ve teknolojik',
  'Sıcak ve davetkâr',
  'Lüks ve zarif',
  'Rüya gibi ve soyut',
  'Fütüristik ve iddialı',
  'Melankolik ve nostaljik',
];

export const LIGHTINGS = [
  'Sıcak altın saat ışığı (golden hour)',
  'Soğuk mavi neon ışığı',
  'Yumuşak dağınık stüdyo ışığı',
  'Yüksek kontrastlı sinematik ışık',
  'Sisli ve puslu atmosferik ışık',
  'Sırt aydınlatması (rim light)',
  'Spot ışık ve derin gölgeler',
  'Volumetrik güneş ışınları',
];

export const CAMERAS = [
  'Ön cephe (frontal)',
  'Geniş açı (wide angle)',
  'Portre (85mm)',
  'Makro / yakın çekim',
  'Kuş bakışı (top-down)',
  'Yerden yukarı (low angle)',
  'Telefoto (200mm)',
  'Balık gözü (fisheye)',
  'İzometrik kamera',
];

const STYLE_PROMPTS = {
  'Siberpunk / Neon': 'cyberpunk aesthetic, neon glow accents, holographic elements, high contrast, dystopian urban atmosphere',
  'Fütüristik / Sci-Fi': 'sci-fi futurism, sleek futuristic architecture, advanced technology, clean lines, sci-fi ambiance',
  'Minimalist / Yalın': 'minimalist composition, generous negative space, clean geometry, subtle details, refined simplicity',
  'Vintage / Retro': 'vintage retro aesthetic, film grain, faded colors, retro color grading, nostalgic 80s/90s vibe',
  'Gerçekçi / Fotorealistik': 'photorealistic, ultra detailed, physically accurate lighting and materials, 8k, professional photography',
  'İzometrik 3D': 'isometric 3D view, soft studio lighting, smooth matte materials, playful proportions, octane render style',
  'Flat Design (Düz Tasarım)': 'flat vector design, bold geometric shapes, solid vibrant colors, no gradients, modern iconography',
  'Dijital Yağlı Boya': 'digital oil painting, expressive brush strokes, rich textured color blending, painterly details',
  'Çizgi Roman / Konsept Çizim': 'comic book style, bold ink outlines, dramatic shading, cel shading, graphic novel feel',
  'Lo-fi / Analog': 'lo-fi analog photography, 35mm film grain, soft focus, warm analog tones, light leaks',
  'Pastel / Yumuşak': 'soft pastel palette, dreamy soft shadows, gentle gradients, tender atmosphere, airy feel',
  'Karanlık / Melankolik': 'dark moody tones, deep shadows, melancholic atmosphere, desaturated colors, cinematic noir',
  'Altın / Lüks / Premium': 'luxury premium aesthetic, gold accents, rich materials, elegant lighting, high-end product feel',
  'Doğal / Organik': 'organic natural materials, earthy tones, biophilic design, soft natural light, texture-rich surfaces',
};

const CATEGORY_FRAMES = {
  emote:
    'Small square emote icon design, game badge style, bold readable typography, crisp vector edges, centered composition, compact sticker-like layout, high impact at tiny sizes, transparent background',
  concept:
    'Epic concept art environment illustration, highly detailed world-building scene, cinematic atmosphere, professional concept art quality',
  product:
    'Professional product design visualization, studio-grade mockup presentation, realistic materials and reflections, commercial product photography quality',
  logo:
    'Modern logo design, vector emblem, scalable brand mark, strong silhouette, balanced negative space, professional branding identity',
  poster:
    'Striking poster design, bold typography hierarchy, magazine-quality layout, eye-catching composition, print-ready artwork',
  character:
    'Detailed character design, expressive pose, carefully designed wardrobe and accessories, strong silhouette readability, character sheet quality',
  cover:
    'Premium album/book cover design, artistic typography integration, moody composition, collectible print quality, striking shelf appeal',
  illustration:
    'Beautiful illustration artwork, expressive linework, engaging narrative storytelling, refined color harmony, editorial illustration quality',
  ui:
    'Modern UI interface design, sleek app/web dashboard, thoughtful spacing and typography, glassmorphism accents, high-fidelity product shot',
  social:
    'Trendy social media post design, scroll-stopping composition, vibrant visual hierarchy, mobile-friendly layout, shareable branding',
  packaging:
    'Premium packaging design, elegant box structure, thoughtful material texture, brand typography placement, shelf-ready mockup',
};

function pick(arr, value) {
  if (value) return arr.find((a) => a === value) || value;
  return arr[Math.floor(Math.random() * arr.length)];
}

export function buildPrompt(categoryId, input) {
  const category = CATEGORIES.find((c) => c.id === categoryId) || CATEGORIES[0];
  const isEmote = category.id === 'emote';
  const style = input.style || pick(STYLES);
  const mood = input.mood || (isEmote ? 'Neşeli ve enerjik' : pick(MOODS));
  const lighting = isEmote ? 'Yumuşak dağınık stüdyo ışığı' : input.lighting || pick(LIGHTINGS);
  const camera = isEmote ? 'Ön cephe (frontal)' : input.camera || pick(CAMERAS);

  const styleEn = STYLE_PROMPTS[style] || STYLE_PROMPTS['Minimalist / Yalın'];
  const frame = CATEGORY_FRAMES[category.id];
  const subject = (input.subject || 'belirlenen ana tema').trim();

  const parts = [
    `${frame}.`,
    `Ana konu: ${subject}.`,
    `Stil: ${style} (${styleEn}).`,
    `Ruh hali / atmosfer: ${mood}.`,
    `Işıklandırma: ${lighting}.`,
    `Kamera açısı: ${camera}.`,
    `Kompozisyon: ${input.composition && input.composition.trim() ? input.composition.trim() : 'güçlü odak noktası, dengeli yerleşim, uygun negatif alan'}.`,
  ];

  if (input.colors && input.colors.trim()) {
    parts.push(`Renk paleti: ${input.colors.trim()}.`);
  } else {
    parts.push('Renk paleti: stile uygun harmonik ve sınırlı renk yelpazesi.');
  }

  if (input.detail && input.detail.trim()) {
    parts.push(`Ekstra detaylar: ${input.detail.trim()}.`);
  }

  parts.push('Yüksek çözünürlük, keskin detaylar, profesyonel kompozisyon, award-winning kalitesinde.');

  const negative =
    (input.negative && input.negative.trim()
      ? input.negative.trim() + ', '
      : '') +
    'lowres, blurry, distorted proportions, bad anatomy, bad hands, extra fingers, watermark, signature, text, jpeg artifacts, oversaturated, cropped composition, poor lighting';

  const prompt = `-- Ana Prompt --\n${parts.join('\n')}\n\n-- Negatif Prompt --\n${negative}`;

  return { prompt, style, mood, lighting, camera, category: category.name };
}

// =====================================================================
//  SOHBET MOTORU (Yerel, key'siz)
// =====================================================================

const STYLE_DESCRIPTIONS = {
  'Siberpunk / Neon': 'Neon tabelalar, hologramlar, yağmurlu sokaklar. Yüksek kontrast, füturolojik distopya.',
  'Fütüristik / Sci-Fi': 'Gelecek teknolojileri, şık mimari, temiz çizgiler. Bilim kurgu havası.',
  'Minimalist / Yalın': 'Az ama öz. Bol boşluk, temiz geometri, azaltılmış detay.',
  'Vintage / Retro': 'Film greni, soluk renkler, 80-90\'lar nostaljisi.',
  'Gerçekçi / Fotorealistik': 'Gerçek fotoğraf gibi. Fiziksel ışık, doğru malzemeler, detay.',
  'İzometrik 3D': 'Yumuşak stüdyo ışığında, sevimli oranlarda 3D sahneler.',
  'Flat Design (Düz Tasarım)': 'Sade vektörler, canlı düz renkler, gölgesiz modern görünüm.',
  'Dijital Yağlı Boya': 'Fırça darbeleri, zengin doku, sanatsal boyama hissi.',
  'Çizgi Roman / Konsept Çizim': 'Kalın çizgiler, sert gölgeler, grafik roman havası.',
  'Lo-fi / Analog': '35mm film hissi, gren, sıcak tonlar, ışık sızmaları.',
  'Pastel / Yumuşak': 'Pastel tonlar, rüya gibi yumuşak gölgeler, ferah atmosfer.',
  'Karanlık / Melankolik': 'Derin gölgeler, doygunluğu düşük renkler, sinematik kara film.',
  'Altın / Lüks / Premium': 'Altın detaylar, zengin malzemeler, yüksek kalite hissi.',
  'Doğal / Organik': 'Toprak tonları, doğal malzemeler, biyofilik tasarım.',
};

const HELP_TEXT =
  'Bana ne tasarlamak istediğini kısaca anlat (örn: "Steam emote, 10+ oyun rozeti", "minimal lüks kahve kutusu ambalajı", "siberpunk albüm kapağı"). Sana doğrudan kopyalamaya hazır bir konsept promptu çıkarırım. İstersen üstteki "Prompt Mimarı" panelinden kategori seçip kutuları doldurarak da üretebilirsin.';

// ---- Kullanıcı anlatımını yapılandırılmış prompta çeviren sezgi motoru ----

function detectCategory(text) {
  const t = text.toLowerCase();
  const map = [
    [['emote', 'ikon', 'icon', 'avatar', 'sticker', 'emoji', 'rozet', 'rozetler', 'emote lar', 'emotelar'], 'emote'],
    [['logo', 'marka', 'amblem', 'monogram'], 'logo'],
    [['poster', 'afiş'], 'poster'],
    [['karakter', 'portre'], 'character'],
    [['ambalaj', 'kutu', 'etiket', 'kavanoz', 'şişe', 'paket'], 'packaging'],
    [['kapak', 'albüm', 'kitap kapağı'], 'cover'],
    [['ürün', 'mockup', 'cihaz'], 'product'],
    [['ui', 'arayüz', 'dashboard', 'landing'], 'ui'],
    [['instagram', 'sosyal medya', 'banner', 'gönderi'], 'social'],
    [['illüstrasyon', 'çizim', 'resimleme'], 'illustration'],
    [['sahne', 'ortam', 'dünya', 'konsept', 'oyun'], 'concept'],
  ];
  for (const [kws, id] of map) {
    if (kws.some((k) => t.includes(k))) return id;
  }
  return 'concept';
}

function detectStyle(text) {
  const t = text.toLowerCase();
  const map = [
    [['siberpunk', 'neon', 'holografik'], 'Siberpunk / Neon'],
    [['fütüristik', 'sci-fi', 'gelecek'], 'Fütüristik / Sci-Fi'],
    [['minimal', 'yalın', 'sade', 'göz alıcı'], 'Minimalist / Yalın'],
    [['vintage', 'retro', 'nostaljik'], 'Vintage / Retro'],
    [['gerçekçi', 'fotorealistik', 'fotoğraf'], 'Gerçekçi / Fotorealistik'],
    [['izometrik'], 'İzometrik 3D'],
    [['flat', 'düz'], 'Flat Design (Düz Tasarım)'],
    [['yağlı boya'], 'Dijital Yağlı Boya'],
    [['çizgi roman', 'grafik roman'], 'Çizgi Roman / Konsept Çizim'],
    [['lo-fi', 'analog', 'film gren'], 'Lo-fi / Analog'],
    [['pastel', 'yumuşak'], 'Pastel / Yumuşak'],
    [['karanlık', 'melankolik', 'noir'], 'Karanlık / Melankolik'],
    [['lüks', 'premium', 'altın', 'görkemli', 'şık'], 'Altın / Lüks / Premium'],
    [['doğal', 'organik'], 'Doğal / Organik'],
  ];
  for (const [kws, name] of map) {
    if (kws.some((k) => t.includes(k))) return name;
  }
  return '';
}

function detectMood(text) {
  const t = text.toLowerCase();
  const map = [
    [['dramatik', 'güçlü', 'epik'], 'Dramatik ve güçlü'],
    [['huzurlu', 'sakin'], 'Huzurlu ve sakin'],
    [['gizemli', 'merak'], 'Gizemli ve merak uyandırıcı'],
    [['neşeli', 'enerjik', 'eğlenceli'], 'Neşeli ve enerjik'],
    [['soğuk', 'teknolojik'], 'Soğuk ve teknolojik'],
    [['sıcak', 'davetkâr'], 'Sıcak ve davetkâr'],
    [['lüks', 'zarif', 'premium'], 'Lüks ve zarif'],
    [['rüya', 'soyut'], 'Rüya gibi ve soyut'],
    [['iddialı', 'futuristik'], 'Fütüristik ve iddialı'],
    [['nostaljik'], 'Melankolik ve nostaljik'],
  ];
  for (const [kws, name] of map) {
    if (kws.some((k) => t.includes(k))) return name;
  }
  return '';
}

function extractSubject(raw) {
  let s = raw.trim().replace(/[.!?]+$/, '');
  const noise = [
    'bana', 'bize', 'lütfen', 'bir', 'bu', 'şu', 'o',
    'promptu', "prompt'u", 'promptun', 'prompt',
    'oluşturacak', 'yapacak', 'üretecek', 'hazırlayacak', 'hazırla',
    'yaz', 'üret', 'oluştur', 'tasarla', 'ver',
    'istiyorum', 'istersem', 'için', 'olacak', 'olsun', 'şekilde',
  ];
  for (const w of noise) {
    s = s.replace(new RegExp('(^|\\s)' + w + '(?=\\s|$)', 'gi'), ' ');
  }
  s = s.replace(/\s+/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1) || raw.trim();
}

export function localReply(userText, _history) {
  const t = userText.toLowerCase();

  if (/(merhaba|selam|hey|naber)/.test(t) && t.length < 30) {
    return { text: 'Merhaba! Ben tasarım konseptlerinde sana yardımcı olan yapay zeka asistanın. Ne tasarlamak istediğini söyle, sana hazır konsept promptu çıkarayım. 🎨', isPrompt: false };
  }

  if (/(nasıl çalışırsın|ne yapabilirsin|yeteneğin|yardım)/.test(t)) {
    return { text: HELP_TEXT, isPrompt: false };
  }

  if (/(hangi stil|stil öner|tarz öner)/.test(t)) {
    const list = Object.entries(STYLE_DESCRIPTIONS)
      .map(([name, desc]) => `• ${name}: ${desc}`)
      .join('\n');
    return { text: `Projene göre popüler tasarım stilleri:\n\n${list}\n\nHangisini denemek istersin? Belirtirsen o stille detaylı bir prompt üretirim.`, isPrompt: false };
  }

  if (/(renk|palet|renklendir)/.test(t) && /(öner|ne|hangi)/.test(t)) {
    return { text: 'İyi bir renk paleti şöyle kurgulanır: 1 ana renk (%60), 1 ikincil renk (%30), 1 vurgu rengi (%10). Örnek öneriler:\n\n• Fütüristik: koyu lacivert + camgöbeği + neon yeşili vurgu\n• Lüks: fildişi + antik altın + kömür siyahı\n• Doğal: krem + zeytin yeşili + pişmiş toprak\n• Enerjik: turuncu + sarı + lacivert kontrast\n\nKonunu söyle, sana özel palet çıkarayım.', isPrompt: false };
  }

  if (/(prompt|yaz|üret|oluştur|tasarla|fikir|konsept|emote|ikon|logo|afiş|ambalaj|kapak|karakter|rozet)/.test(t) || t.length > 15) {
    const subject = extractSubject(userText);
    const input = {
      subject,
      style: detectStyle(userText),
      mood: detectMood(userText),
    };
    if (/(artış|artarak|her.*daha|ilerle|aşama|seviye|bir öncekinden)/.test(t)) {
      input.detail =
        'her seviyede görsel zenginlik ve göz alıcılık kademeli olarak artmalı; bir sonraki her emote/öğe bir öncekinden daha etkileyici ve premium olmalı';
    }
    const result = buildPrompt(detectCategory(userText), input);
    return { text: `Kategori: **${result.category}**\n\n${result.prompt}`, isPrompt: true };
  }

  return { text: HELP_TEXT, isPrompt: false };
}

// =====================================================================
//  ÇEVRİMİÇİ MOTOR (Pollinations - ücretsiz, key'siz)
// =====================================================================

export async function onlineReply(userText, history) {
  const system =
    'Sen profesyonel bir grafik tasarımcı asistanısın. Türkçe, kısa ama etkili cevaplar ver. ' +
    'Kullanıcı bir tasarım/konsept anlatırsa ona: 1) uygun stiller, 2) renk paleti, ' +
    '3) kopyalamaya hazır detaylı bir konsept promptu (Türkçe açıklama + İngilizce anahtar kelimeler) ver.';
  const historyText = history
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Kullanıcı' : 'Asistan'}: ${m.text}`)
    .join('\n');

  const prompt = `${system}\n\nKonuşma geçmişi:\n${historyText}\n\nKullanıcı: ${userText}\nAsistan:`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  try {
    const res = await fetch(
      `https://text.pollinations.ai/${encodeURIComponent(prompt.slice(0, 3000))}`,
      { signal: controller.signal }
    );
    if (!res.ok) throw new Error('http ' + res.status);
    const text = await res.text();
    if (!text || text.trim().length < 3) throw new Error('boş cevap');
    return text.trim();
  } finally {
    clearTimeout(timer);
  }
}

export async function generateReply(userText, history, online) {
  if (online) {
    try {
      const reply = await onlineReply(userText, history);
      return { text: reply, online: true, isPrompt: false };
    } catch {
      return { ...localReply(userText, history), online: false };
    }
  }
  return { ...localReply(userText, history), online: false };
}
