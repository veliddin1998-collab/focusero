# Araştırma sürümü (2.3)

- `index.html`: katılımcının kullanacağı sürüm. Kod ister (FOC001 biçiminde), süreler gerçektir. Klan, reklam, satın alma, günlük hediye, akşam etkinliği, veli raporu ve örnek veri kapalıdır.
- `demo.html`: sunum sürümü. Bütün ekranlar açıktır, 15 dakika 15 saniyede geçer. Kaydı ayrıdır.
- Kayıt: `Ayarlar → Kayıtlarımı Gönder` seansları CSV olarak verir. `status`: tamamlandi, birakildi, kesildi. `leave_count`: 5 saniye içinde dönülen ayrılma sayısı.
- Kontrol: `node kontrol.js`
- Sınırlar: Kayıt yalnızca telefonda durur, haftalık alınmalıdır. Ekranı açık tutma yalnızca https adresinde çalışır. Tarayıcı, ekran kilidi ile başka uygulamaya geçişi ayırt edemez.

# Focusero — UI / Animasyon / SFX Rehberi

Bu klasördeki prototip, GDD v2.1'deki 19 ekranın tamamını çalışan bir mobil oyun arayüzü olarak uygular.
Amaç: her elemanın bir "uygulama" değil **oyun** gibi hissettirmesi (Archero 2 / Clash Royale / Brawl Stars çizgisi).

## Çalıştırma

```bash
python -m http.server 5391
```

Sonra `http://localhost:5391` adresini açın. Masaüstünde telefon çerçevesi içinde, telefonda tam ekran açılır.
Build adımı yok; saf HTML/CSS/JS. `Ayarlar → Demo Hızı x60` ile 15 dakikalık bölüm 15 saniyede biter.
Doğrudan bir ekrana gitmek için: `index.html#dragons`, `#clan`, `#stats`, `#store`, `#map`, `#profile`.

## Referans alınan oyun kalıpları

| Kalıp | Nereden | Focusero'da nerede |
|---|---|---|
| Kalın koyu dış hatlı, alttan "dudaklı" 3D butonlar; basınca 3px çöker | Archero 2, Clash Royale | Tüm `.btn` varyantları |
| Dış hatlı (stroke + gölge) başlık fontu | Archero 2, Brawl Stars | `.ot` sınıfı (Baloo Bhai 2) |
| Seçili sekmesi genişleyen, ikonu yukarı zıplayan alt menü | Archero 2 | `#nav` |
| Avatar + seviye rozeti + XP barı; "+" butonlu para birimi hapları | Archero 2 | `#topbar` |
| Dikey, kıvrılan bölüm haritası; mevcut düğümde avatar iğnesi | Archero, Candy Crush | Kule Haritası |
| Dönen ışın (ray) arka planı ile ödül/nadirlik gösterimi | Clash Royale sandıkları | Zafer, kuluçka, birleştirme, rozet |
| Yıldızların tek tek "çakılması" | Archero, Angry Birds | Zafer ekranı |
| Sayaca uçan altın/elmas + sayaç "punch" animasyonu | Royal Match, Archero | Tüm ödüller |
| 3 kez dokunulan / sallanan sandık açma | Clash Royale, Brawl Stars | Mağaza, seri sandıkları |
| Hazır mesajlı güvenli sohbet | Clash Royale (quick chat) | Klan sohbeti (7-14 yaş güvenliği) |
| Kırmızı bildirim noktaları (zıplayan) | Neredeyse tüm F2P oyunlar | Sekmeler, yan butonlar |
| Sürükle-bırak diziliş + renk uyum bonusu | Archero 2 ekipman, Merge Dragons | Ejderha Ordusu |
| Ağaç büyüten ilerleme metaforu | Forest (üretkenlik) | Haftalık Akademik Orman |

## Görsel sistem

- **Dış hat rengi:** `#1b1236` — her panel, buton, ikon ve karakterde 3–4px.
- **Fontlar:** Başlık/buton `Baloo Bhai 2`, gövde `Baloo 2 500–700`. Yeni font seçerken ş, ğ, İ harflerini kontrol et; Lilita One ve Fredoka bunları içermiyor.
- **Buton anatomisi:** üst→orta gradyan + alt iç gölge (dudak) + üstte parlak yarım kapsül + 4px koyu alt gölge. Basılınca `translateY(3px)` ve dudak incelir.
- **Buton renkleri:** Yeşil = ana eylem · Sarı = ödül/reklam · Mavi = ikincil · Mor = birleştirme/premium · Kırmızı = tehlike · Gri = pasif (dokunulunca sallanır + hata sesi).
- **Nadirlik renkleri:** Yeşil (Yaygın) → Mavi (Nadir) → Mor (Epik) → Altın (Efsanevi) → Kırmızı (Mistik). Ejderha gövdesi, kart çerçevesi, ışın rengi ve yumurta hepsi bu paleti kullanır.
- **Tüm sanat vektörel:** ejderhalar (4 tür × 5 kademe; kademe arttıkça kanat büyür, taç ve aura eklenir), yumurtalar (3 çatlak aşaması), karakterler, sandıklar, madalyalar, ağaçlar (6 büyüme aşaması), oda sahnesi. Hepsi `js/art.js` içinde.

## Animasyon zamanlamaları

| Olay | Süre | Eğri |
|---|---|---|
| Buton basma | 90 ms | ease-out |
| Popup açılış (0.5 → 1.06 → 0.97 → 1) | 420 ms | back-out |
| Sekme geçişi (kayma) | 260 ms | `cubic-bezier(.2,.9,.3,1.1)` |
| Bulut perdesi (odak modu, zafer gibi büyük geçişler) | 420 ms giriş + 480 ms çıkış | — |
| Yıldız çakılması (her biri) | 450 ms, 280 ms arayla | back-out |
| Uçan para (her biri) | 900–1100 ms, 55 ms arayla | yay (bezier) |
| Sayaç sayma | 600–800 ms | cubic ease-out |
| Yumurta çatlaması | 3 × 520 ms sallanma → flaş → patlama | — |
| CTA nabzı / parlama | 1.7 s / 3.2 s döngü | ease-in-out |

`prefers-reduced-motion` açıksa sürekli animasyonlar kapanır ve parçacık sayısı düşer.

## Ses efektleri (WebAudio ile sentezlenir, dosya yok)

`click`, `tab`, `open`, `close`, `pop`, `coin`, `count`, `gem`, `reward`, `star`, `thud`, `crack`, `hatch`, `merge`, `whoosh`, `error`, `levelup`, `fail`, `tick` (son 10 sn), `warn` (5 sn uyarısı), `start`, `sparkle`, `grow`, `bell`, `unlock`, `chest`, `stamp`, `freeze`, `fire`.
Müzik: Ana ekranlarda C–Am–F–G pentatonik döngü; odak modunda yavaş ambient pad. Hepsi Ayarlar'dan kapatılabilir. Titreşim `navigator.vibrate` ile.

## Odak modu kuralları (GDD 4.3)

- Uygulama arka plana alınırsa (`visibilitychange`) 5 saniye içinde dönülürse seans devam eder, "dikkat dağıtıcı engellendi" sayılır ve 1 yıldız düşer.
- Pencere odağı kaybolursa ekranda büyük 5→0 geri sayımı çıkar; sıfırda seans başarısız olur.
- "Acil Çıkış" yanlışlıkla basılmasın diye **basılı tutmalı** (1.3 sn).
- Başarısızlıkta XP düşmez; yumurta ve altın kaybedilir; teselli ekranı çıkar.
- Ekran uyku kilidi (`wakeLock`) desteklenen cihazlarda açık tutulur.

## Ebeveyn güvenliği

- Gerçek para ile alım ve Veli Raporu, çarpma sorulu **ebeveyn kapısı** arkasındadır.
- Premium yumurtalarda haftalık 3 adet limit.
- Klan sohbeti yalnızca hazır mesajlarla yapılır; serbest metin yoktur.
- İsimler rastgele, çocuğa uygun isim üreticisinden gelir.

## Prototip sınırları

- Klan üyeleri, sohbet cevapları, sıralama ve reklam **simülasyondur**; sunucu yoktur. İlerleme `localStorage`'da tutulur.
- İlk açılışta ekranlar boş görünmesin diye örnek bir haftalık veri yüklenir (`Ayarlar → Sıfırdan Başla` ile temizlenir).
- Gerçek bir mobil uygulamada App Blocker, bildirimler ve arka plan kontrolü yerel (native) API'lerle yapılmalıdır. Bu prototip Unity / Flutter / React Native ekibi için birebir görsel ve davranış referansıdır.
