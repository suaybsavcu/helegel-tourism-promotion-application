export interface MuseumVenue {
  id: string;
  locationId?: string;
  name: string;
  zone: string;
  hours: string;
  closedDay: string;
  entryFee: string;
  museCardValid: boolean;
  type: 'museum' | 'culture' | 'live';
  description: string;
  highlight: string;
}

export interface CityFestival {
  id: string;
  name: string;
  month: string;
  season: string;
  location: string;
  description: string;
  highlight: string;
}

export interface PhotoSpot {
  id: string;
  locationId: string;
  title: string;
  bestTime: string;
  angleTip: string;
  zone: string;
}

export interface SeasonAdvice {
  season: string;
  months: string;
  tempRange: string;
  vibe: string;
  advice: string;
}

export const MUSEUM_VENUES: MuseumVenue[] = [
  {
    id: 'm-ickale',
    locationId: 'ickale-muzesi',
    name: 'Diyarbakır Arkeoloji Müzesi (İçkale Kompleksi)',
    zone: 'Sur · İçkale',
    hours: '08:30 — 17:30 (Yaz 19:00)',
    closedDay: 'Her gün açık',
    entryFee: 'MüzeKart Geçerli (Yabancı ziyaretçi gişeli)',
    museCardValid: true,
    type: 'museum',
    description:
      'Körtik Tepe’den Roma ve Artuklu dönemine uzanan 12.000 yıllık Mezopotamya eserlerinin sergilendiği tarihi İçkale yerleşkesi.',
    highlight: 'St. George Kilisesi sanat galerisi ve tarihi cezaevi avlusu aynı kompleksteki duraklardır.',
  },
  {
    id: 'm-taranci',
    locationId: 'cahit-sitki-muzesi',
    name: 'Cahit Sıtkı Tarancı Kültür Müzesi',
    zone: 'Sur · Camii Kebir',
    hours: '08:30 — 17:00',
    closedDay: 'Pazartesi kapalı olabilir',
    entryFee: 'Ücretsiz / Sembolik Giriş',
    museCardValid: false,
    type: 'museum',
    description:
      'Ünlü şair Cahit Sıtkı Tarancı’nın doğduğu, bazalt taşlı ve süs havuzlu klasik 18. yüzyıl Diyarbakır evi.',
    highlight: 'Yazlık ve kışlık eyvan mimarisini görmek için Diyarbakır’daki en güzel sivil mimari örneği.',
  },
  {
    id: 'm-dengbej',
    locationId: 'dengbej-evi',
    name: 'Dengbêj Evi (Kürtçe Sözlü Edebiyat Konağı)',
    zone: 'Sur · Yenikapı',
    hours: '09:00 — 17:30',
    closedDay: 'Pazar günleri sınırlı',
    entryFee: 'Ücretsiz',
    museCardValid: false,
    type: 'live',
    description:
      'Mezopotamya’nın en köklü sözlü tarih geleneği olan dengbêjlerin, enstrümansız canlı stran (türkü) ve destan seslendirdiği tarihi taş konak.',
    highlight: 'Özellikle 11:00–15:30 arası avluda canlı dengbêj dinletisine denk gelme şansı yüksektir.',
  },
  {
    id: 'm-cemilpasa',
    locationId: 'cemil-pasa-konagi',
    name: 'Cemil Paşa Konağı (Diyarbakır Kent Müzesi)',
    zone: 'Sur · Ali Paşa',
    hours: '09:00 — 17:30',
    closedDay: 'Pazartesi',
    entryFee: 'Ücretsiz / Belediye İşletmesi',
    museCardValid: false,
    type: 'museum',
    description:
      'Diyarbakır’ın ipekçilik, kuyumculuk, eski esnaf kültürü ve şehir tarihini balmumu canlandırmalarla anlatan dev taş konak.',
    highlight: 'Konağın haremlik ve selamlık avluları fotoğraf çekimi için olağanüstüdür.',
  },
  {
    id: 'm-ahmedarif',
    locationId: 'ahmed-arif-muzesi',
    name: 'Ahmed Arif Edebiyat Müze Kütüphanesi',
    zone: 'Sur · Hasırlı',
    hours: '09:00 — 17:30',
    closedDay: 'Pazar',
    entryFee: 'Ücretsiz',
    museCardValid: false,
    type: 'culture',
    description:
      '“Hasretinden Prangalar Eskittim” şairi Ahmed Arif’in el yazmaları, kişisel eşyaları ve Güneydoğu edebiyat arşivi.',
    highlight: 'Avludaki dev asma ağacının altında ücretsiz okuma ve dinlenme alanı bulunur.',
  },
  {
    id: 'm-ziyagokalp',
    locationId: 'ziya-gokalp-muzesi',
    name: 'Ziya Gökalp Müzesi',
    zone: 'Sur · Gökalp Sokak',
    hours: '08:30 — 17:00',
    closedDay: 'Pazartesi',
    entryFee: 'Ücretsiz',
    museCardValid: false,
    type: 'museum',
    description:
      'Sosyolog ve düşünür Ziya Gökalp’in doğduğu geleneksel siyah-beyaz bazalt taşlı konak.',
    highlight: 'Hasan Paşa Hanı ve Ulu Cami’ye yürüyerek sadece 4 dakika uzaklıktadır.',
  },
  {
    id: 'm-zerzevan',
    locationId: 'zerzevan-kalesi',
    name: 'Zerzevan Kalesi & Mithras Örenyeri',
    zone: 'Çınar · 45. Km',
    hours: '08:00 — 18:30 (Yaz 19:30)',
    closedDay: 'Her gün açık',
    entryFee: 'MüzeKart Geçerli',
    museCardValid: true,
    type: 'museum',
    description:
      'Doğu Roma İmparatorluğu sınır garnizonu ve yeraltı Mithras Tapınağı.',
    highlight: 'Gişe kapanışından 1 saat önce giriş yapmanız önerilir.',
  },
];

export const CITY_FESTIVALS: CityFestival[] = [
  {
    id: 'f-nevruz',
    name: 'Diyarbakır Newroz / Bahar Şenlikleri',
    month: '21 Mart',
    season: 'İlkbahar',
    location: 'Newroz Parkı (Bağlar) & Şehir Geneli',
    description:
      'Bölgenin en büyük bahar karşılaması; geleneksel kıyafetler, halk oyunları ve büyük açık hava konserleriyle kutlanır.',
    highlight: 'Mart ayında otel ve uçak biletlerini birkaç hafta önceden ayırtmanız önerilir.',
  },
  {
    id: 'f-karpuz',
    name: 'Geleneksel Diyarbakır Karpuz Festivali',
    month: 'Eylül Ortası',
    season: 'Sonbahar',
    location: 'Dağkapı Meydanı & Sur İçi',
    description:
      'Dicle kıyısındaki kumlu topraklarda güvercin gübresiyle yetiştirilen 40–60 kiloluk dev Diyarbakır karpuzlarının yarıştığı şenlik.',
    highlight: 'Dev karpuz yarışmaları, yerel müzik dinletileri ve taze karpuz ikramları yapılır.',
  },
  {
    id: 'f-kultur-yolu',
    name: 'Sur Kültür Yolu Festivali',
    month: 'Ekim',
    season: 'Sonbahar',
    location: 'İçkale, Kurşunlu, Keçi Burcu & Sezai Karakoç KM',
    description:
      '9 gün boyunca sergiler, konserler, gastronomi atölyeleri, tiyatro oyunları ve gece müze gezilerinin düzenlendiği dev kültür festivali.',
    highlight: 'Ekim ayı hem 24°C ideal havası hem de festival etkinlikleri için yılın en iyi zamanıdır.',
  },
  {
    id: 'f-tiyatro',
    name: 'Devlet Tiyatrosu & Amed Şehir Tiyatrosu Sezonu',
    month: 'Ekim — Mayıs',
    season: 'Sonbahar / Kış',
    location: 'Orhan Asena Sahnesi & Sezai Karakoç Kültür Merkezi',
    description:
      'Diyarbakır’da sonbahar-kış akşamları tiyatro ve akustik konserlerle çok canlı geçer.',
    highlight: 'Ofis ve Yenişehir bölgesindeki kültür merkezlerinde biletler çok ekonomiktir.',
  },
];

export const PHOTO_SPOTS: PhotoSpot[] = [
  {
    id: 'p-keci-burcu',
    locationId: 'keci-burcu',
    title: 'Keçi Burcu Terası (Hevsel & Dicle Panoraması)',
    bestTime: '17:00 — 18:45 (Günbatımı)',
    angleTip: 'Surların en eski burcundan UNESCO Hevsel Bahçeleri ve On Gözlü Köprü’yü aynı kareye alın.',
    zone: 'Sur İçi',
  },
  {
    id: 'p-ongozlu',
    locationId: 'on-gozlu-kopru',
    title: 'On Gözlü Köprü & Kırklar Dağı Yansıması',
    bestTime: '18:00 — 20:00 (Mavi Saatler)',
    angleTip: 'Nehir kıyısındaki çay bahçelerinin alt iskelesinden köprünün 10 kemerinin suya yansımasını çekin.',
    zone: 'Dicle Kıyısı',
  },
  {
    id: 'p-ulucami',
    locationId: 'ulu-cami',
    title: 'Ulu Cami Avlusu (Siyah Bazalt & Beyaz Kalker)',
    bestTime: '08:30 — 10:00 (Sabah Işığı)',
    angleTip: 'Sabah eğik güneş ışığında avlunun iki katlı sütunlu cephesi ve güneş saati gölgeleri harika çıkar.',
    zone: 'Sur Merkez',
  },
  {
    id: 'p-zerzevan',
    locationId: 'zerzevan-kalesi',
    title: 'Zerzevan Kalesi Güney Burcu & Mithras',
    bestTime: '08:00 — 09:30 veya 17:00',
    angleTip: 'Kayalık sırt üzerindeki Roma surlarının Mezopotamya ovasına bakan ufuk çizgisini yakalayın.',
    zone: 'Çınar · 45 km',
  },
];

export const SEASON_GUIDES: SeasonAdvice[] = [
  {
    season: 'İlkbahar',
    months: 'Mart — Mayıs',
    tempRange: '15°C — 27°C',
    vibe: 'En Yeşil Dönem',
    advice: 'Hevsel Bahçeleri ve Eğil kanyonları yemyeşildir; ince ceket ve yürüyüş ayakkabısı yeterlidir.',
  },
  {
    season: 'Yaz',
    months: 'Haziran — Ağustos',
    tempRange: '34°C — 43°C',
    vibe: 'Gündüz Gölge, Gece Canlı',
    advice: '11:30–16:00 arası hanlarda veya AVM’lerde dinlenin; Diyarbakır asıl 18:00–01:00 arası canlanır.',
  },
  {
    season: 'Sonbahar',
    months: 'Eylül — Kasım',
    tempRange: '17°C — 28°C',
    vibe: 'Altın Sezon & Festivaller',
    advice: 'Sur yürüyüşleri, Karpuz Festivali ve Kültür Yolu için yılın en konforlu dönemidir.',
  },
  {
    season: 'Kış',
    months: 'Aralık — Şubat',
    tempRange: '2°C — 12°C',
    vibe: 'Sıcak Hanlar & Termal',
    advice: 'Kaburga dolması, kadayıf ve Çermik kaplıcaları için idealdir; rüzgarlık/mont alın.',
  },
];
