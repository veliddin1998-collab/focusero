/* Focusero — statik oyun verisi (denge tabloları, içerik, metinler) */
/* index.html = araştırma sürümü · index.html?demo = sunum (örnek veri, hızlı süre, bütün ekranlar). Kayıtları ayrıdır. */
const DEMO = new URLSearchParams(location.search).has('demo');
const VERSION = DEMO ? '2.3-demo' : '2.3-arastirma';
const DATA = {
  rarities: [
    { id: 0, name: 'Yaygın',   color: 'Yeşil',   c1: '#a6f76a', c2: '#4cc137', c3: '#1f7a26', belly: '#efffc9', glow: '#7dff5a', power: 10 },
    { id: 1, name: 'Nadir',    color: 'Mavi',    c1: '#8fdcff', c2: '#3a9df5', c3: '#1a52b8', belly: '#dff5ff', glow: '#4fc3ff', power: 35 },
    { id: 2, name: 'Epik',     color: 'Mor',     c1: '#dda8ff', c2: '#9d5cf5', c3: '#5424b0', belly: '#f4e6ff', glow: '#c07bff', power: 120 },
    { id: 3, name: 'Efsanevi', color: 'Altın',   c1: '#fff08a', c2: '#ffbb1f', c3: '#c46d06', belly: '#fff7d4', glow: '#ffd24a', power: 400 },
    { id: 4, name: 'Mistik',   color: 'Kırmızı', c1: '#ff9d8a', c2: '#f23b4f', c3: '#9c0f2c', belly: '#ffe6d6', glow: '#ff4a5e', power: 1300 },
  ],
  tierTitle: ['Yavru', 'Genç', 'Usta', 'Kadim', 'Mistik'],
  species: {
    kivilcim: { name: 'Kıvılcım', perk: 'gold',  perkName: 'Altın Bonusu',        per: [2, 4, 8, 14, 22], desc: 'Bölüm sonunda daha çok altın getirir.' },
    damla:    { name: 'Damla',    perk: 'egg',   perkName: 'Nadir Yumurta Şansı', per: [2, 4, 8, 14, 22], desc: 'Nadir yumurta düşme şansını artırır.' },
    esinti:   { name: 'Esinti',   perk: 'hatch', perkName: 'Kuluçka Hızı',        per: [2, 4, 7, 11, 16], desc: 'Kuluçkadaki yumurtalar daha hızlı çatlar.' },
    tascik:   { name: 'Taşçık',   perk: 'power', perkName: 'Ordu Gücü',           per: [3, 6, 10, 16, 25], desc: 'Tüm ordunun toplam gücünü artırır.' },
  },
  speciesKeys: ['kivilcim', 'damla', 'esinti', 'tascik'],
  hatchMin: [3, 10, 30, 60, 120],

  factions: {
    wind:  { name: 'Rüzgar Gezginleri',   short: 'Rüzgar', perk: 'Kuluçka süreleri %5 daha kısa', c1: '#8fe0ff', c2: '#35a6f5', c3: '#1a5fc4', emblem: 'wing' },
    earth: { name: 'Toprak Koruyucuları', short: 'Toprak', perk: 'Bölüm sonu altın %5 daha fazla', c1: '#8ff07a', c2: '#2fb356', c3: '#17703a', emblem: 'leaf' },
  },

  /* Kule: 10 kat x 10 bölüm. req = kata girmek için gereken ordu gücü */
  floors: [
    { name: 'Fısıldayan Orman',   sky: ['#7fd8ff', '#c8f5b8'], g1: '#6fd24f', g2: '#2e8f3a', acc: '#ffe08a', req: 0 },
    { name: 'Mantar Vadisi',      sky: ['#ffb3d9', '#c9f0e0'], g1: '#5fd6b0', g2: '#2a8a78', acc: '#ff6fa8', req: 20 },
    { name: 'Şelale Köprüsü',     sky: ['#6fc7ff', '#b8f0ff'], g1: '#4fc0e8', g2: '#1f6fae', acc: '#ffffff', req: 60 },
    { name: 'Kum Saati Çölü',     sky: ['#ffd98a', '#ffeccb'], g1: '#f2c25a', g2: '#b8792a', acc: '#ff8a3d', req: 130 },
    { name: 'Kristal Mağaralar',  sky: ['#8a6cff', '#d6c4ff'], g1: '#b48cff', g2: '#5b35b8', acc: '#7ff6ff', req: 250 },
    { name: 'Lav Nehri',          sky: ['#ff8a5c', '#ffd08a'], g1: '#8a5a4a', g2: '#4a2a26', acc: '#ff4a1f', req: 450 },
    { name: 'Buz Kalesi',         sky: ['#9fe6ff', '#effcff'], g1: '#dff6ff', g2: '#7fb8e0', acc: '#5fd0ff', req: 750 },
    { name: 'Yıldız Kütüphanesi', sky: ['#2a2a7a', '#6a5cc4'], g1: '#4a4ab0', g2: '#24246a', acc: '#ffd84a', req: 1200 },
    { name: 'Gökkuşağı Köprüsü',  sky: ['#ffc6e8', '#c6e8ff'], g1: '#ff9ad0', g2: '#9a6ad8', acc: '#fff06a', req: 1900 },
    { name: 'Bulut Zirvesi',      sky: ['#bfe8ff', '#ffffff'], g1: '#ffffff', g2: '#a8c8f0', acc: '#ffd24a', req: 3000 },
  ],

  /* Ordu dizilişi: 1 Kırmızı (Lider) · 2 Sarı · 3 Mor · 4 Mavi. r = slotun renk kademesi */
  slots: [
    { r: 4, lvl: 1, leader: true },
    { r: 3, lvl: 8 }, { r: 3, lvl: 8 },
    { r: 2, lvl: 4 }, { r: 2, lvl: 4 }, { r: 2, lvl: 4 },
    { r: 1, lvl: 1 }, { r: 1, lvl: 1 }, { r: 1, lvl: 1 }, { r: 1, lvl: 1 },
  ],

  subjects: [
    { id: 'mat', name: 'Ders tekrarı', color: '#3a9df5' },
    { id: 'tr',  name: 'Sınav',    color: '#ff6b6b' },
    { id: 'fen', name: 'Ödev / Proje',       color: '#4cc137' },
    { id: 'ing', name: 'Okuma', color: '#9d5cf5' },
    { id: 'sos', name: 'Yazma',    color: '#ffb81f' },
    { id: 'dig', name: 'Diğer',     color: '#8f98c4' },
  ],

  badges: [
    { id: 'ilk',     name: 'İlk Adım',           desc: 'İlk odak seansını tamamla',         sym: 'star',   color: '#4cc137', stat: 'sessions',   target: 1 },
    { id: 'kurt',    name: 'Kitap Kurdu',        desc: 'Toplam 10 saat odaklan',            sym: 'book',   color: '#3a9df5', stat: 'hours',      target: 10 },
    { id: 'terbiye', name: 'Ejderha Terbiyecisi', desc: '5 kez ejderha birleştir',          sym: 'wing',   color: '#9d5cf5', stat: 'merges',     target: 5 },
    { id: 'avci',    name: 'Yumurta Avcısı',     desc: '50 yumurta çatlat',                 sym: 'egg',    color: '#ffb81f', stat: 'hatched',    target: 50 },
    { id: 'ates',    name: 'Çalışma Ateşi',      desc: '7 günlük seri yakala',              sym: 'flame',  color: '#ff6b3d', stat: 'streakBest', target: 7 },
    { id: 'baykus',  name: 'Gece Baykuşu',       desc: 'Akşam etkinliğinde 5 seans bitir',  sym: 'moon',   color: '#6a5cff', stat: 'happy',      target: 5 },
    { id: 'kule',    name: 'Kule Tırmanıcısı',   desc: '2. Kata ulaş',                      sym: 'tower',  color: '#1fb8a8', stat: 'floor',      target: 2 },
    { id: 'derin',   name: 'Derin Odak',         desc: '30 dakikalık bir bölüm tamamla',    sym: 'clock',  color: '#28c4ff', stat: 'long',       target: 1 },
    { id: 'efsane',  name: 'Efsane Avcısı',      desc: 'Efsanevi bir ejderha kazan',        sym: 'crown',  color: '#ffc21f', stat: 'maxTier',    target: 3 },
    { id: 'irade',   name: 'Demir İrade',        desc: '20 dikkat dağıtıcıyı engelle',      sym: 'shield', color: '#6b8ab8', stat: 'blocked',    target: 20 },
    { id: 'maraton', name: 'Maratoncu',          desc: 'Bir günde 4 seans tamamla',         sym: 'bolt',   color: '#ff8a1f', stat: 'dayMax',     target: 4 },
    { id: 'bilge',   name: 'Bilge Baykuş',       desc: 'Toplam 100 saat odaklan',           sym: 'trophy', color: '#ff4a8a', stat: 'hours',      target: 100 },
  ],

  streakChests: [
    { d: 7,  color: '#3a9df5', gold: 300, gems: 30 },
    { d: 14, color: '#9d5cf5', gold: 600, gems: 60, egg: 2 },
    { d: 30, color: '#ffbb1f', gold: 1500, gems: 150, egg: 3 },
  ],

  tips: [
    'Telefonunu ekranı aşağı bakacak şekilde masaya bırak.',
    'Aynı renkten 3 ejderha birleşince bir üst renge dönüşür!',
    'Her akşam 20:00 - 22:00 arası ödüller 2 katına çıkar.',
    'Serini korumak için her gün en az 1 bölüm tamamla.',
    'Taşçık ejderhaları tüm ordunun gücünü artırır.',
    'Odak bozulsa bile deneyim puanın düşmez.',
  ],
  petLines: [
    'Telefonu Bırak!', 'Harika gidiyorsun!', 'Yumurta ısınıyor...', 'Sadece sen ve kitabın!',
    'Beynin şu an büyüyor!', 'Mola sonra, odak şimdi!', 'Az kaldı, pes etme!', 'Seninle gurur duyuyorum!',
  ],
  hubLines: [
    'Bugün bir bölüm daha?', 'Yumurtalar seni bekliyor!', 'Klanın çalışıyor, katıl!', 'Serini koru, ateşi büyüt!',
  ],
  nameAdj: ['Cesur', 'Parlak', 'Hızlı', 'Bilge', 'Neşeli', 'Sakin', 'Uçan', 'Yıldız', 'Minik', 'Güçlü', 'Sihirli', 'Meraklı'],
  nameNoun: ['Baykuş', 'Tilki', 'Kaplan', 'Ejderha', 'Sincap', 'Kartal', 'Yunus', 'Panda', 'Kirpi', 'Aslan', 'Penguen', 'Kuzgun'],

  clan: {
    name: 'Gece Kuşları', emblem: 'moon', color: '#6a5cff', goal: 6000,
    members: [
      { n: 'Uçan Kirpi', lvl: 14, min: 720, on: true,  f: 'wind'  },
      { n: 'Sihirli Panda', lvl: 11, min: 655, on: true, f: 'earth' },
      { n: 'Bilge Tilki', lvl: 12, min: 590, on: false, f: 'earth' },
      { n: 'Yıldız Kartal', lvl: 9, min: 540, on: true, f: 'wind' },
      { n: 'Neşeli Yunus', lvl: 8, min: 470, on: false, f: 'wind' },
      { n: 'Meraklı Sincap', lvl: 10, min: 430, on: true, f: 'earth' },
      { n: 'Minik Aslan', lvl: 6, min: 360, on: false, f: 'earth' },
      { n: 'Güçlü Penguen', lvl: 7, min: 310, on: true, f: 'wind' },
      { n: 'Sakin Kuzgun', lvl: 5, min: 240, on: false, f: 'wind' },
      { n: 'Hızlı Kaplan', lvl: 4, min: 180, on: false, f: 'earth' },
    ],
    chat: [
      { who: 'Uçan Kirpi', t: 'Akşam etkinliğine herkes gelsin! 🌙' },
      { who: 'Sihirli Panda', t: 'Matematik ödevini bitirdim 💪' },
      { who: 'Yıldız Kartal', t: 'Mor ejderha çıktı!! 🐉' },
    ],
  },
  clans: [
    { name: 'Kitap Ejderleri', emblem: 'book',  color: '#ff6b3d', min: 9840 },
    { name: 'Zirve Avcıları',  emblem: 'tower', color: '#1fb8a8', min: 8920 },
    { name: 'Gece Kuşları',    emblem: 'moon',  color: '#6a5cff', min: 0, me: true },
    { name: 'Altın Kalemler',  emblem: 'crown', color: '#ffbb1f', min: 6480 },
    { name: 'Orman Bekçileri', emblem: 'leaf',  color: '#4cc137', min: 5910 },
    { name: 'Yıldız Tozu',     emblem: 'star',  color: '#ff4a8a', min: 5120 },
    { name: 'Rüzgar Kanatları', emblem: 'wing', color: '#3a9df5', min: 4380 },
    { name: 'Demir Kalkanlar', emblem: 'shield', color: '#6b8ab8', min: 3720 },
  ],
  quickChat: ['Hadi çalışalım! 📚', 'Harika iş! 👏', 'Bana katıl! 🐉', 'Mola veriyorum ☕', 'Başardım! 🎉', 'İyi geceler 🌙'],
  botReplies: ['Süpersin! 👏', 'Geliyorum! 📚', 'Hadi hadi! 🔥', 'Ben de başlıyorum 💪', 'Ejderhan çok tatlı 🐉', '🎉🎉'],

  merchantLines: ['Hoş geldin genç büyücü!', 'Bugün yumurtalar pek parlak!', 'Haftalık limitler seni korur.', 'Elmaslar kuluçkayı hızlandırır!'],
};

/* Araştırma sürümünde saate bağlı ödül ve klan kapalı; bunlardan söz eden içerik de çıkar */
if (!DEMO) {
  DATA.badges = DATA.badges.filter((b) => b.id !== 'baykus');
  DATA.tips = DATA.tips.filter((t) => !t.includes('20:00'));
  DATA.hubLines = DATA.hubLines.filter((t) => !t.includes('Klan'));
}
