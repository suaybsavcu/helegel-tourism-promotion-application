# 🏰 Helegel - Diyarbakır Rehberi & Şehir Portalı

[![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?logo=leaflet&logoColor=white)](https://leafletjs.com/)
[![PWA Ready](https://img.shields.io/badge/PWA-Ready-orange?logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **"Helegel!"** — Diyarbakır'ın kadim sokaklarında yankılanan *"Hadi gel, buraya buyur!"* samimiyetiyle hazırlanan, şehre ilk kez gelen turistler, kamu personelleri, üniversite öğrencileri ve kent sakinleri için tasarlanmış **hepsi bir arada açık kaynaklı şehir rehberi ve interaktif keşif platformu**.

---

## 📌 İçindekiler
- [Öne Çıkan Özellikler](#-öne-çıkan-özellikler)
- [Modüller & Kapsam](#-modüller--kapsam)
  - [1. İnteraktif Harita](#1-i̇nteraktif-şehir-haritası-leaflet--openstreetmap)
  - [2. Havalimanı & Otogar Ulaşım](#2-ulaşım-rehberi-havalimanı--otogar-hatları)
  - [3. Sur İçi Yürüyüş Turları](#3-sur-i̇çi-tematik-yürüyüş-turları)
  - [4. 40+ Kafe & Cadde 75 Rehberi](#4-40-seçkin-kafe--cadde-75-diclekent-sur)
  - [5. 15+ Park & Rekreasyon Alanı](#5-15-park--yeşil-alan-rehberi)
  - [6. Gastronomi & Fiyat Şeffaflığı](#6-gastronomi--kazıklanmama-rehberi)
  - [7. Sağlık & Acil Durum](#7-sağlık-merkezleri--özel-hastaneler)
  - [8. Kiralık Konut & Mahalle Rehberi](#8-kiralık-konut--mahalle-yaşam-rehberi)
  - [9. Çok Dilli Yerel Sözlük](#9-yerel-sözlük-ve-pratik-diyaloglar)
  - [10. Güneş & Gölge Saatleri](#10-hava-durumu--güneşgölge-analizi)
- [Ekran Görüntüleri & Tasarım Felsefesi](#-tasarım-felsefesi)
- [Teknoloji Yığını (Tech Stack)](#-teknoloji-yığını)
- [Hızlı Başlangıç (Kurulum & Çalıştırma)](#-hızlı-başlangıç)
- [Android Studio & Mobil APK Derleme Kılavuzu](#-mobil-cihaza-kurulum-android--ios)
- [Proje Dosya Yapısı](#-proje-dosya-yapısı)
- [Katkıda Bulunma (Contributing)](#-katkıda-bulunma)
- [Lisans](#-lisans)

---

## 🌟 Öne Çıkan Özellikler

- 📍 **60+ Doğrulanmış POI (Önemli Nokta):** Tarihi mekanlar, kafeler, parklar, hastaneler ve lezzet durakları hassas GPS koordinatlarıyla haritada.
- 🗺️ **Hafif ve Hızlı İnteraktif Harita:** Google API kotalarına ve gizlilik kısıtlamalarına takılmayan, Leaflet & OpenStreetMap destekli harita motoru.
- 🧭 **Google Maps Doğrudan Rota Entegrasyonu:** Tek dokunuşla cihazın varsayılan haritasında navigasyonu başlatma.
- 🛡️ **Turist Scam & Kazıklanma Koruması:** Gerçek porsiyon fiyatları, porsiyon gramajı ipuçları ve güvenilir tarihi işletmeler.
- ☀️ **Diyarbakır Sıcağına Özel Güneş/Gölge Algoritması:** Hangi saatlerde Sur sokaklarında, hangi saatlerde klimalı AVM ve müzelerde gezilmesi gerektiğini söyleyen akıllı widget.
- 📱 **Mobil & Çevrimdışı Öncelikli:** Hem PWA olarak tek tıkla ana ekrana eklenebilir, hem de Capacitor ile saf Android Studio projesine dönüştürülebilir.

---

## 🧭 Modüller & Kapsam

### 1. İnteraktif Şehir Haritası (Leaflet & OpenStreetMap)
- Sur İçi, Kayapınar (Cadde 75, Diclekent, 50'lik Yol), Bağlar, Yenişehir (Ofis) ve Dağkapı bölgelerini kapsayan filtreleme sistemi.
- İşaretçilere tıklandığında açılan detay kartı, çalışma saatleri, fiyat seviyesi, popüler lezzetleri ve tek tıkla navigasyon bağlantısı.

### 2. Ulaşım Rehberi (Havalimanı & Otogar Hatları)
- **Havalimanı Hatları:** `Z2` ve `Z3` belediye otobüslerinin güncel güzergâhları, durak sıralaması ve çalışma saatleri.
- **Otogar Hatları:** `C11`, `AY`, `A1` ekspres hatları.
- **Diyarkart & Dolmuş Rehberi:** Kart dolum noktaları, temassız kredi kartı kullanımı, minibüs renk kodları ve taksi ücret ipuçları.

### 3. Sur İçi Tematik Yürüyüş Turları
Kaybolmadan ve sıcaktan bunalmadan tarihi yarımadayı gezebilmek için 3 rota:
1. **Ekspres Sur Turu (2.5 Saat):** Dağkapı Meydanı → Ulu Camii → Hasan Paşa Hanı → Cahit Sıtkı Tarancı Müzesi → Dört Ayaklı Minare.
2. **Zanaatkarlar & Tarihi Hanlar Rotası (3.5 Saat):** Sülüklü Han → Bakırcılar Çarşısı → Aşefçiler Çarşısı → Deliller Hanı.
3. **Kadim İnançlar & Kültür Yolu (4 Saat):** Meryem Ana Süryani Kadim Kilisesi → Surp Giragos Ermeni Kilisesi → İçkale & Hz. Süleyman Camii (27 Sahabe Türbesi) → Hevsel Bahçeleri & On Gözlü Köprü.

### 4. 40+ Seçkin Kafe & Cadde 75, Diclekent, Sur
- **Cadde 75 (Mahabad Bulvarı):** Diyarbakır'ın Bağdat Caddesi / Nişantaşı'sı sayılan geniş bulvarda 3. nesil kahveciler ve modern bistro kafeler.
- **Diclekent & 50'lik Yol:** Üniversite öğrencileri, yazılımcılar ve uzaktan çalışanlar için ideal sessiz çalışma kafeleri (Wi-Fi, priz olanakları).
- **Sur İçi Otantik Mekanlar:** Menengiç kahvesi, reyhan şerbeti ve dengbêj ezgileri eşliğinde avlulu tarihi konaklar.

### 5. 15+ Park & Yeşil Alan Rehberi
- UNESCO Dünya Mirası Listesi'ndeki **Hevsel Bahçeleri** ve **Dicle Vadisi Millet Bahçesi**.
- Efsanevi balıklarıyla **Anzele Parkı**, **Tema Park**, **Kent Meydanı** ve **15 Temmuz Şehitler Parkı**.
- Aileler için piknik, çocuk oyun alanı, yürüyüş ve bisiklet parkurları bilgileri.

### 6. Gastronomi & Kazıklanmama Rehberi
- Tescilli lezzetler: Diyarbakır Ciğer Kebabı (sabah kahvaltısında ciğer kültürü), Burma Kadayıf, Meftune, Kaburga Dolması, Çörek, Meyir Çorbası.
- Şehir merkezindeki en köklü ustaların adresleri (Dağkapı, Ofis, Diclekent).
- Fiyat şeffaflığı & kazıklanmama uyarıları: Şiş sayısı, ikram salatalar (ezme, sumaklı soğan, közlenmiş biber) için ekstra ücret talep edilemeyeceği hatırlatması.

### 7. Sağlık Merkezleri & Özel Hastaneler
- Kamu Hastaneleri: Dicle Üniversitesi Tıp Fakültesi, Gazi Yaşargil Eğitim ve Araştırma Hastanesi, Selahaddin Eyyubi Devlet Hastanesi.
- Özel Hastaneler: Memorial Diyarbakır, Genesis Hospital, Dünya Hastanesi, Veni Vidi Göz vb.
- Acil numaralar (112 Acil, 153 Alo Zabıta, 155 Polis İmdat).

### 8. Kiralık Konut & Mahalle Yaşam Rehberi
Diyarbakır'a tayini çıkan memurlar, doktorlar, akademisyenler ve yeni taşınanlar için:
- **Diclekent & Gaziler:** Nezih, aileye uygun, yüksek güvenlikli siteler.
- **75. Yol (Mahabad Bulvarı):** Modern rezidanslar, canlı cadde hayatı, yeni konutlar.
- **Ofis (Yenişehir):** Merkezi lokasyon, tren garına yakınlık, hareketli çarşı.
- 1+1, 2+1, 3+1 ortalama kira skalası ve Sahibinden otomatik arama bağlantıları.

### 9. Yerel Sözlük ve Pratik Diyaloglar
- Kürtçe (Kurmancî) - Türkçe - İngilizce sesletimli mini konuşma kılavuzu.
- Selamlaşma (*Çawa yî?*, *Spas dikim*), esnaf pazarlığı (*Bi çendî ye?*, *Kêm bike*), yön sorma ve teşekkür ifadeleri.

### 10. Hava Durumu & Güneş/Gölge Analizi
- Diyarbakır'ın yaz aylarında 40°C+'yi bulan mikroklimalı yapısı için güncel sıcaklık ve saatlik gölge tavsiyeleri:
  - *12:00 - 16:30:* Müzeler, klimalı hanlar ve AVM'ler.
  - *17:00 sonrasında:* Ongözlü Köprü, Hevsel seyir terası, Sur surları ve Cadde 75 açık hava kafeleri.

---

## 🎨 Tasarım Felsefesi

Uygulamanın görsel kimliği Diyarbakır'ın mimari dokusundan esinlenmiştir:
- **Siyah Bazalt Taşı:** `stone-900` ve `stone-950` zeminler Diyarbakır Surları'nın volkanik Karacadağ bazalt taşını simgeler.
- **Kehribar & İpek Yolu Sarısı:** `amber-500` ve `amber-400` tonları Mezopotamya güneşi ve tarihi hanların sarı kireçtaşı kemerlerini yansıtır.
- **Karpuz Kırmızısı:** Diyarbakır'ın coğrafi işaretli karpuzundan ilham alan canlı vurgular.
- **Tipografi:** Başlıklarda edebi ve tarihi bir ağırlık için `Playfair Display`, arayüz metinlerinde ise yüksek okunurluk sağlayan `Plus Jakarta Sans`.

---

## 💻 Teknoloji Yığını

| Kategori | Teknoloji | Açıklama |
| :--- | :--- | :--- |
| **Framework** | [React 19](https://react.dev/) | Modern fonksiyonel bileşenler & React Hooks |
| **Derleyici / Sunucu** | [Vite 6](https://vitejs.dev/) | Ultra hızlı HMR ve hafif üretim derlemesi |
| **Stil / Arayüz** | [Tailwind CSS v4](https://tailwindcss.com/) | Modern `@import "tailwindcss";` mimarisi |
| **Harita Motoru** | [Leaflet](https://leafletjs.com/) + OpenStreetMap | Ücretsiz, kotalara bağlı olmayan interaktif harita |
| **Animasyonlar** | [Motion (Framer Motion)](https://motion.dev/) | Akıcı geçişler ve modal açılışları |
| **İkonlar** | [Lucide React](https://lucide.dev/) | Minimalist ve tutarlı vektör ikon seti |
| **Tip Güvenliği** | [TypeScript 5](https://www.typescriptlang.org/) | Tam tip güvenliği ve genişletilebilir modeller |
| **Mobil Uyumluluk** | PWA & Capacitor Ready | Doğrudan Android Studio & Xcode derleme desteği |

---

## 🚀 Hızlı Başlangıç

### Önkoşullar
- Bilgisayarınızda **Node.js 22.18 veya üzeri** yüklü olmalıdır (CI Node 22 kullanır). `npm start`, `server.ts` dosyasını derlemeden doğrudan `node` ile çalıştırır; bu, Node'un 22.18 ile varsayılan açılan TypeScript tip silme (type stripping) özelliğine dayanır, daha eski sürümlerde çalışmaz.
- Tercihen `npm`, `pnpm` veya `bun` paket yöneticisi.

### 1. Projeyi Klonlayın
```bash
git clone https://github.com/suaybsavcu/helegel-tourism-promotion-application.git
cd helegel-tourism-promotion-application
```

### 2. Bağımlılıkları Yükleyin
```bash
npm install
```

### 3. Geliştirme Sunucusunu Başlatın
```bash
npm run dev
```
Tarayıcınızda [http://localhost:3000](http://localhost:3000) adresine giderek Helegel'i anında kullanmaya başlayabilirsiniz!

### 4. Üretim Derlemesi (Build)
```bash
npm run build
```
Oluşan optimize edilmiş statik dosyalar `/dist` klasörüne aktarılacaktır.

Derlenen sürümü sunmak için sunucuyu üretim modunda başlatın; `NODE_ENV=production` verilmezse sunucu `/dist` yerine Vite geliştirme sunucusunu açar:
```bash
NODE_ENV=production PORT=3000 npm start
curl http://localhost:3000/api/health   # {"ok":true,"service":"helegel-api"}
```
Windows PowerShell'de: `$env:NODE_ENV="production"; npm start`. `PORT` verilmezse 3000 kullanılır; 1–65535 aralığında tam sayı olmayan bir değer (ör. `PORT=80a`, `PORT=70000`) sessizce 3000'e düşmez, sunucu açık bir hata mesajıyla başlamayı reddeder (`src/lib/port.ts`). Planlayıcı için `GEMINI_API_KEY` ortam değişkeni (ya da `.env`, bkz. `.env.example`) tanımlı olmalıdır.

### 5. Testler ve Tip Kontrolü
```bash
npm test        # tests/*.test.ts (node:test + tsx)
npm run lint    # tsc --noEmit
```
GitHub Actions (`.github/workflows/test.yml`) her push ve pull request'te bağımlılıkları `bun.lock` ile (`bun install --frozen-lockfile`) kurar, ardından tip kontrolü, testler ve `vite build` çalıştırır.

AI gezi planlayıcısının (`/api/plan-itinerary`) çıktısı `src/lib/itinerary.ts` ile doğrulanır: katalogda olmayan `locationId` içeren duraklar atılır, gün aralığı sınırlanır, saatler `HH:MM` biçimine getirilir, her durağın kategorisi modelin cevabından değil katalogdaki yer kaydından alınır ve duraklar gün/saat sırasına dizilir. Prompt'taki sıcak saat kuralına uyulup uyulmadığı da ölçülür (`src/lib/heatCheck.ts`): açık hava yerleri (`park`, `regional`) 12:00–15:30 arasına konduysa bu durakların sayısı `parsePlannerResponse` sonucunda atılan durak sayaçlarının yanında `middayOutdoorStops` olarak hesaplanır (API yanıtına eklenmez) ve sunucu loguna uyarı yazılır; böylece prompt ya da model değiştiğinde LLM'in kurala uyumu sayıyla takip edilebilir. `historic` sayılmaz, çünkü katalog bu kategoriyi hem sur gibi açık alanlar hem de öğle saatinde önerilen müzeler için kullanır.

İsteğin kendisi de `src/lib/planRequest.ts` ile temizlenir: istemciden gelen yer listesi LLM prompt'una eklenmeden önce satır sonu ve `|` karakterleri silinir, alan uzunlukları sınırlanır, geçersiz/tekrarlanan `id`'ler atılır, liste en fazla 150 yerle (`MAX_PLACES`) sınırlanır — bu sınır, arayüzün gönderdiği tüm katalogdan (`src/data/places.ts`, listenin sonundaki bölgesel yerler dahil) büyük tutulur ve bir testle korunur; gün sayısı 1–3, dil `tr/en/ku` ile sınırlıdır. Modelin cevabı `src/lib/plannerResponse.ts` ile doğrulanır: boş cevap (`EMPTY_RESPONSE`), bozuk JSON ya da şemaya uymayan değer (`null`, dizi, `stops` dizisi olmayan nesne → `MALFORMED_RESPONSE`) ve geçerli durak kalmaması (`NO_STOPS`) durumlarında API `502` ve sabit bir `code` döner; nesne olmayan durak kayıtları atılır. Gemini çağrısındaki hatalar `src/lib/plannerErrors.ts` ile sabit kodlara çevrilir (`UPSTREAM_RATE_LIMITED` → 429, `UPSTREAM_AUTH_FAILED` → 503, `UPSTREAM_TIMEOUT` → 504, diğerleri `INTERNAL_ERROR` → 500); Gemini çağrısı `src/lib/timeout.ts` ile süre sınırlıdır (varsayılan 30 sn, `PLANNER_TIMEOUT_SECONDS`): süre dolunca istek iptal edilir ve `504 UPSTREAM_TIMEOUT` döner. Ham hata mesajı yalnızca sunucu loguna yazılır, istemciye gönderilmez. Bozuk JSON gövdesi `400 INVALID_JSON`, 1 MB sınırını aşan gövde `413 PAYLOAD_TOO_LARGE` olarak JSON biçiminde döner (`src/lib/requestBodyErrors.ts`); Express'in varsayılan HTML hata sayfası `/api` altında kullanılmaz. Eşleşmeyen `/api` istekleri de SPA sayfasına düşmez: bilinmeyen yol `404 NOT_FOUND`, bilinen yola yanlış metot (ör. `GET /api/plan-itinerary`) `405 METHOD_NOT_ALLOWED` ve `Allow` başlığıyla JSON olarak döner (`src/lib/apiNotFound.ts`). Yer listesi boş ya da geçersizse API `400 NO_PLACES` döner. Arayüz, sunucunun İngilizce `error` metnini ziyaretçiye göstermez: `code` değerini `src/lib/plannerErrorMessages.ts` ile seçili dile (TR/EN/KU) çevirir (ör. `RATE_LIMITED` → "biraz bekleyip tekrar deneyin"), bilinmeyen kodlarda genel mesajı HTTP durum koduyla gösterir; JSON olmayan cevaplar (ör. proxy'nin HTML 502 sayfası) da çökme yerine bu genel mesaja düşer.

Gemini kotasını korumak için planlayıcı IP başına sınırlıdır (`src/lib/rateLimit.ts`): varsayılan 60 saniyede 10 istek, `PLANNER_RATE_LIMIT` ve `PLANNER_RATE_WINDOW_SECONDS` ile ayarlanır. Sınır aşılınca `429` + `Retry-After` başlığı döner. Sayaç süreç belleğinde tutulur (tek sunucu için); ters proxy arkasında (Cloud Run, nginx) gerçek istemci IP'si için `TRUST_PROXY` ayarlanmalıdır (`src/lib/trustProxy.ts`): `1` = bir proxy katmanına güven, `true` = hepsine, ya da `loopback, 10.0.0.0/8` gibi alt ağ listesi. Varsayılan kapalıdır, çünkü `X-Forwarded-For` başlığı istemci tarafından taklit edilebilir.

---

## 📱 Mobil Cihaza Kurulum (Android & iOS)

Helegel iki farklı mobil kullanım yöntemi sunar:

### 1. Yöntem (En Kolay): PWA Olarak Telefona Ekleme
Herhangi bir kod derlemeden veya uygulama mağazası beklemeden:
- **Android (Chrome):** Siteyi açın, sağ üstteki üç noktaya `(⋮)` dokunun ve **"Ana ekrana ekle"** veya **"Uygulamayı yükle"**yi seçin.
- **iOS (Safari):** Safari'de alt bardaki **"Paylaş"** (kare içinden yukarı ok) simgesine dokunun ve **"Ana Ekrana Ekle"** butonuna basın.

### 2. Yöntem: Android Studio (APK) ve Xcode Derlemesi
Projeyi [Capacitor](https://capacitorjs.com/) ile resmi bir Android Studio / Xcode projesine dönüştürebilirsiniz:

```bash
# 1. Capacitor paketlerini yükleyin
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios

# 2. Capacitor'ı başlatın ve platformları ekleyin
npx cap init Helegel com.helegel.app --web-dir dist
npx cap add android
npx cap add ios

# 3. Projeyi derleyin ve Android Studio'yu açın
npm run build
npx cap sync
npx cap open android
```
Bu komut bilgisayarınızdaki Android Studio'yu otomatik olarak açacaktır. Üst menüdeki yeşil **Run (▶)** butonuna tıklayarak emülatörde veya USB ile bağlı telefonunuzda uygulamanızı çalıştırabilir, `Build > Build APK(s)` ile imzalı APK dosyanızı oluşturabilirsiniz.

---

## 📁 Proje Dosya Yapısı

```text
├── index.html                  # HTML5 giriş sayfası, SEO ve font tanımları
├── metadata.json               # AI Studio & uygulama üstveri tanımları
├── package.json                # Bağımlılıklar ve npm scriptleri
├── tsconfig.json               # TypeScript yapılandırması
├── vite.config.ts              # Vite ve Tailwind eklenti yapılandırması
├── server.ts                   # Express API (sağlık kontrolü + Gemini gezi planlayıcı)
├── tests/
│   ├── itinerary.test.ts       # Planlayıcı çıktı doğrulama testleri
│   ├── heatCheck.test.ts       # Öğle sıcağında açık hava durağı (prompt kuralı) kontrol testleri
│   ├── placesCatalog.test.ts   # Yer kataloğu veri testleri (tekil id, bölge içi koordinat, zorunlu alanlar, puan aralığı)
│   ├── planRequest.test.ts     # Planlayıcı istek doğrulama testleri
│   ├── rateLimit.test.ts       # Planlayıcı hız sınırı testleri
│   ├── requestBodyErrors.test.ts # Bozuk/büyük JSON gövdesi hata testleri
│   ├── timeout.test.ts         # Gemini çağrısı süre sınırı testleri
│   └── trustProxy.test.ts      # TRUST_PROXY ayrıştırma testleri
└── src/
    ├── main.tsx                # React kök render noktası
    ├── App.tsx                 # Ana sayfa, sekme yöneticisi ve hub görünümü
    ├── index.css               # Tailwind CSS v4 ve özel harita stilleri
    ├── lib/
    │   ├── itinerary.ts        # AI planlayıcı çıktısını doğrulama (saf fonksiyonlar)
    │   └── planRequest.ts      # planlayıcı isteğini doğrulama, prompt enjeksiyonuna karşı temizleme
    ├── types/
    │   └── index.ts            # POI, otobüs hatları, turlar, gastronomi tipleri
    ├── data/
    │   ├── places.ts           # 60+ Doğrulanmış POI lokasyon koordinatları
    │   ├── transits.ts         # Havalimanı (Z2, Z3) & Otogar hatları
    │   ├── tours.ts            # 3 Adet Sur İçi tematik yürüyüş rotası
    │   ├── gastronomy.ts       # Yöresel lezzetler, fiyatlar & scam uyarıları
    │   ├── housing.ts          # İlçe güvenlik skorları, kiralar & Sahibinden url
    │   └── phrases.ts          # Kürtçe - Türkçe pratik konuşma sözlüğü
    └── components/
        ├── Navbar.tsx          # Üst gezinti menüsü, sekme butonları
        ├── InteractiveMap.tsx  # Leaflet harita motoru ve kategori filtreleri
        ├── TransitGuide.tsx    # Otobüs saatleri, durakları ve bilet rehberi
        ├── SurTours.tsx        # Yürüyüş rotaları ve adım adım harita rehberi
        ├── CafeDirectory.tsx   # 40+ Kafe, Cadde 75 ve çalışma mekanları
        ├── ParksDirectory.tsx  # 15+ Park ve yeşil alan kataloğu
        ├── GastronomyGuide.tsx # Yeme-içme kültürü ve fiyat şeffaflığı
        ├── HealthcareGuide.tsx # Hastaneler ve acil numaralar
        ├── HousingGuide.tsx    # Kiralık ev ve mahalle yaşam kılavuzu
        ├── Phrasebook.tsx      # Sesletimli yerel sözlük arayüzü
        ├── WeatherWidget.tsx   # Canlı saatlik gölge/güneş durumu asistanı
        └── AndroidStudioModal.tsx # Mobil APK derleme rehberi modalı
```

---

## 🤝 Katkıda Bulunma (Contributing)

Diyarbakır sürekli gelişen ve yenilenen bir şehir! Yeni bir kafe eklemek, otobüs saatlerindeki değişiklikleri güncellemek veya yeni bir gezi rotası önermek isterseniz:

1. Bu depoyu (repository) forklayın (`Fork`).
2. Yeni özelliğiniz için bir dal açın (`git checkout -b feature/yeni-lezzet-duragi`).
3. Değişikliklerinizi yapıp test edin (`npm test`, `npm run lint` & `npm run build`).
4. Değişikliklerinizi commit edin (`git commit -m 'feat: Yeni Sur içi kahvecisi eklendi'`).
5. Dalınıza push yapın (`git push origin feature/yeni-lezzet-duragi`).
6. Bir **Pull Request** açın.

---

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) kapsamında açık kaynak olarak sunulmuştur. Dilediğiniz gibi geliştirebilir, ticari veya kişisel projelerinizde kullanabilirsiniz.

---

<div align="center">
  <sub>Kadim Şehir Diyarbakır’a Sevgiyle Hazırlanmıştır. 🍉</sub>
</div>
