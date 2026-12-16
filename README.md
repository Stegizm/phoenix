# 🔥 Phoenix — Günlük Takip ve Disiplin Oyunlaştırması

Phoenix, günlük planını **zaman blokları** ve **yan görevler** ile yönetmeni, irade puanı ve seri ile disiplini oyunlaştıran, tamamen tarayıcıda çalışan bir PWA'dır. Sunucu, hesap veya internet bağlantısı gerekmez; tüm veriler cihazın `localStorage` alanında kalır.

**Canlı uygulama:** https://stegizm.github.io/phoenix/
**Proje sayfası:** https://stegizm.github.io/

---

## İçindekiler

- [Özellikler](#özellikler)
- [Oyun kuralları](#oyun-kuralları)
- [Ekran görünümleri](#ekran-görünümleri)
- [Kurulum](#kurulum)
- [Dosya yapısı](#dosya-yapısı)
- [Veri modeli](#veri-modeli)
- [Klavye kısayolları](#klavye-kısayolları)
- [Erişilebilirlik](#erişilebilirlik)
- [Gizlilik](#gizlilik)
- [Teknoloji](#teknoloji)

---

## Özellikler

### ⏱️ Zaman blokları ve odak kartı
- Saatlik zaman çizelgesinde süreli bloklar. Blok başlayınca odak kartı kırmızıya döner, geri sayım ve ilerleme çubuğu canlı çalışır.
- Aktif blokta “Şu an saat 16:15 ve 16:00–16:40 bloğundasın” bağlam metni.
- Blok başlarken ve süre dolunca sentetik ses + titreşim uyarısı.
- **Telafi et:** kaçan blok yarım XP ve altınla geri kazanılabilir.
- **Atla:** blok atlanınca irade düşer; atlanan blok sonradan tamamlanamaz.

### ✅ Yan görevler
- Süresiz, esnek görevler: Küçük (10 XP · 3 altın), Orta (20 XP · 6 altın), Büyük (35 XP · 11 altın).
- Boşluklarda tamamlanır, iradeyi yükseltir.

### 🔁 Tekrarlayan görevler
- Görev eklerken “Her gün” veya “Hafta içi her gün” seçilebilir.
- Yeni gün başlarken tekrarlayan görevler otomatik olarak oluşturulur (aynı görev ikinci kez eklenmez).

### 🎯 Günlük görevler
Her gün sıfırlanan üç küçük hedef:
| Görev | Ödül |
| --- | --- |
| 3 zaman bloğunu tamamla | +15 altın |
| 2 yan görevi tamamla | +8 altın |
| 45 dakikalık bir bloğu tamamla | +12 altın |

### 🏅 Rütbe, seviye ve başarımlar
- Rütbeler: **Bronz → Gümüş → Altın → Platin → Obsidyen** (0 / 300 / 800 / 1600 / 2800 XP).
- Seviye: `floor(XP / 120) + 1`.
- Üst başlıkta rütbe ilerleme çubuğu.
- Rütbe atlayınca **+30 altın bonus**.
- 12 başarım (İlk Kıvılcım, İstikrar, Demir İrade, Haftalık Alev, Ay Tanrısı, Telafi Ustası, Kusursuz Gün ve daha fazlası). Analiz görünümünde kazanılanlar renkli görünür.

### 🛡️ İrade ve seri sistemi
- İrade puanı 100 üzerinden başlar.
  - Blok kaçtı: **−20**
  - Blok atlandı: **−12**
  - Blok tamamlandı: **+6**
  - Yan görev tamamlandı: **+2**
- İrade **0** olursa gün kilitlenir: XP, altın ve ödüller yarın 00:00'a kadar çalışmaz.
- **Seri:** bloklu bir günün tüm blokları tamamlanırsa (ya da yalnız yan görev varsa en az biri) gün başarılı sayılır.
- **Seri Dondurma Kalkanı:** 80 altın, en fazla 3 stok. O gece için kullanılırsa başarısız günde seri sıfırlanmaz, 1 kalkan harcanır.

### 🛒 Ödül marketi
- Kendi ödüllerini ekle/düzenle/sil; emoji ve altın fiyatı belirle.
- Satın alınan ödüller “Kazandıkların” listesine düşer; gerçekten kullanınca **Kullan** ile işaretlenir.
- **Hafta sonu indirimi:** cumartesi ve pazar tüm ödüller %20 indirimli.
- **Çifte altın günü:** çarşamba günü kazanılan altınlar 2 kat.

### 📋 Şablonlar
- Hafta içi, hafta sonu ve minimal hazır şablonlar.
- Yeni şablon oluştur, görev ekle/çıkar, seçili günden kopyala.
- Seçili güne tek dokunuşla uygula; saati geçmiş bloklar ve mevcut kopyalar atlanır.

### 📊 Analiz görünümü
- Son 30 gün özeti: blok tamamlama yüzdesi, tamamlanan blok/yan görev, başarılı gün, XP ve altın toplamı.
- Son 7 günün XP grafiği.
- En verimli saatler (tamamlanan blokların başlangıç saatine göre).
- Başarımlar ve son günlük notlar.

### 📝 Günlük not
- Her gün için serbest metin notu; Analiz görünümünde son notlar listelenir.

### 🧘 Odak modu ve nefes molası
- **Odak modu:** aktif blok sırasında gereksiz panelleri, dock'u ve üst başlığı gizler; sadece odak kartı kalır. `F` veya `Esc` ile açılıp kapanır.
- **Mola ver:** 2 dakikalık, 4 saniye al / 6 saniye ver yönlendirmeli nefes sayacı.

### 🔔 Bildirimler
- Blok başlamadan 5 dakika önce ve blok başlarken tarayıcı bildirimi (izin verilirse).

### ⚙️ Tercihler
- **Tema:** Açık / Koyu / Otomatik (sistem).
- **Yazı boyutu:** Küçük / Normal / Büyük.
- **Hareketi azalt:** animasyonları azaltır (ayrıca `prefers-reduced-motion` desteklenir).
- **Alarm sesi:** Yumuşak / Parlak / Derin.
- **Sessiz saatler:** seçilen aralıkta alarm sesi çalmaz.
- **Ses efektleri** ve **titreşim** anahtarları.

### 💾 Yedekleme
- JSON yedeği indir (dosya adı `phoenix-yedek-YYYY-MM-DD.json`).
- Geri yüklemede iki seçenek: **Değiştir** (mevcut veriyi siler) veya **Birleştir** (görev, şablon, ödül ve notları ekler; XP/altın/seri yüksek olanı tutar).
- Bozuk veya yanlış dosya reddedilir, mevcut veri korunur.
- Son yedek 7 günden eskiyse hatırlatma gösterilir.

### 🔒 PIN kilidi (isteğe bağlı)
- 4–6 rakamlık PIN belirle. Uygulama açılışta ve “Kilitle”ye basınca PIN sorar.
- PIN yalnızca cihazda, basit bir hash ile saklanır; unutulursa verileri sıfırlamak gerekir.

### 📱 PWA
- `manifest.json` ile ana ekrana eklenebilir, tam ekran açılır.
- Service worker (`sw.js`) yalnızca `https:` üzerinde kaydolur; uygulama kabuğunu önbelleğe alır.

---

## Oyun kuralları

| Olay | XP | Altın | İrade |
| --- | --- | --- | --- |
| Zaman bloğu tamamlandı | `clamp(round(süre × 0.62 / 5) × 5, 15, 80)` | `clamp(round(XP × 0.3), 4, 24)` | +6 |
| Kaçan blok telafisi | Tam XP'nin yarısı | Tam altının yarısı | +6 (bugünse) |
| Yan görev — Küçük | 10 | 3 | +2 |
| Yan görev — Orta | 20 | 6 | +2 |
| Yan görev — Büyük | 35 | 11 | +2 |

- **Çarşamba:** kazanılan altınlar ×2.
- **Hafta sonu:** market fiyatları %20 indirimli.
- **Kaçan blok:** −20 irade. **Atlanan blok:** −12 irade.
- **İrade 0:** gün kilitlenir; tamamlanan görevler XP/altın vermez, ödül alınamaz.
- **Rütbe atlama:** +30 altın.

---

## Ekran görünümleri

- **Bugün:** odak kartı, zaman çizelgesi, seri/kalkan paneli; yan görevler, günlük görevler, günlük not, market önizlemesi.
- **Şablonlar:** kayıtlı rutinler, tek dokunuşla uygulama, şablon editörü.
- **Analiz:** istatistikler, XP grafiği, verimli saatler, başarımlar, notlar.
- **Market:** altın bakiyesi, Seri Dondurma Kalkanı, ödüller, kazanılanlar.
- **Ayarlar:** rütbe/ilerleme, tercihler, yedekleme, PIN, sıfırlama.

Mobilde tek sütun, geniş ekranda iki sütun düzen kullanılır.

---

## Kurulum

Kurulum adımı yoktur; statik dosyalardır.

```bash
# Yerel sunucu ile denemek için
python3 -m http.server 8090 --bind 127.0.0.1
# Tarayıcıda: http://127.0.0.1:8090/index.html
```

GitHub Pages üzerinde doğrudan çalışır. Yeni sürüm yayınlamak için `main` dalına push etmek yeterlidir (Pages `main` / kök dizinden yayınlanır).

---

## Dosya yapısı

```
.
├── index.html          # Uygulama kabuğu (başlık, gün seçici, dock, modal)
├── style.css           # Tasarım sistemi, bileşenler, koyu tema, erişilebilirlik
├── app.js              # Tüm uygulama mantığı (IIFE, bağımlılık yok)
├── manifest.json       # PWA manifest
├── sw.js               # Service worker (app shell önbelleği)
├── icons/
│   ├── icon.svg
│   ├── icon-192.png
│   └── icon-512.png
└── README.md
```

---

## Veri modeli

`localStorage` anahtarı: **`phoenix-v1`** (eski `disiplin-gunluk-v1` verisi varsa otomatik taşınır).

```jsonc
{
  "version": 2,
  "tasks": [ /* { id, type: "block"|"side", title, note, date, status, start, end, durationMin,
                    size, repeat, awardedXp, awardedCoins, recovered, completedAt, ... } */ ],
  "templates": [ /* { id, name, items: [...] } */ ],
  "xp": 0,
  "coins": 0,
  "rank": "bronze",
  "willpower": 100,
  "streak": 0,
  "bestStreak": 0,
  "lastStreakDate": null,
  "streakFreezes": 0,
  "shieldArmedFor": null,
  "rewards": [ /* { id, title, cost, emoji } */ ],
  "redemptions": [ /* { id, rewardId, title, emoji, cost, date, used, usedAt } */ ],
  "notes": { "2026-12-16": "Bugünün notu" },
  "achievements": [ "first", "blocks10" ],
  "quests": { "date": "2026-12-16", "claimed": ["blocks3"] },
  "settings": {
    "sound": true, "vibrate": true, "notify": false,
    "tone": "soft", "quietStart": "", "quietEnd": "",
    "theme": "light", "textSize": "normal", "reduceMotion": false,
    "lastBackup": null, "pin": null
  },
  "lastDailyReset": "2026-12-16"
}
```

Bozuk veya eksik veri güvenli varsayılanlara döner; bilinmeyen alanlar yok sayılır.

---

## Klavye kısayolları

| Tuş | İşlev |
| --- | --- |
| `N` | Yeni görev |
| `F` | Odak modu (Bugün görünümünde) |
| `Esc` | Odak modundan çık |
| `Alt + 1…5` | Bugün / Şablonlar / Analiz / Market / Ayarlar |

Kısayollar form alanlarına yazarken ve modal açıkken çalışmaz.

---

## Erişilebilirlik

- Semantik başlıklar, `aria-label`, `aria-pressed`, `aria-checked`, `aria-current`.
- Toast'lar `role="status"`, önemli olaylar `aria-live="assertive"` ile duyurulur.
- Görünür odak stili, “İçeriğe atla” bağlantısı.
- `prefers-reduced-motion` ve `forced-colors` desteği; ayrıca uygulama içi “Hareketi azalt” ve yazı boyutu seçenekleri.
- 3B butonlar yalnızca `transform` ile hareket eder; klavye ile de basılabilir.

---

## Gizlilik

- Sunucu yoktur, analitik yoktur, çerez yoktur.
- Veriler yalnızca tarayıcının `localStorage` alanında tutulur.
- Dış bağlantı olarak yalnızca Google Fonts (Nunito) yüklenir.

---

## Teknoloji

- Saf HTML, CSS ve JavaScript (build aracı yok, bağımlılık yok).
- Web Audio API ile sentetik tıklama/alarm sesleri (ses dosyası yok).
- `navigator.vibrate` ile haptic geri bildirim.
- Notification API, Service Worker ve Web App Manifest.

---

© Stegizm · [github.com/Stegizm](https://github.com/Stegizm)
