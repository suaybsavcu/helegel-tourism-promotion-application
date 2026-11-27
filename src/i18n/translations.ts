import { LanguageCode } from '../types';

export interface SectionTranslation {
  label: string;
  shortLabel: string;
  hint: string;
  desc: string;
}

export interface TranslationBundle {
  brandSub: string;
  menuBtn: string;
  installApp: string;
  installShort: string;
  menuTitle: string;
  menuSubtitle: string;
  homeBtn: string;
  mapBtn: string;
  heroEyebrow: string;
  heroTitle: string;
  heroDesc: string;
  heroPrimaryBtn: string;
  heroSecondaryBtn: string;
  heroPlannerBtn: string;
  statsYears: string;
  statsCafes: string;
  statsParks: string;
  statsOffline: string;
  guideMenuTitle: string;
  guideMenuSubtitle: string;
  sectionsCountLabel: string;
  liveMapTitle: string;
  liveMapHint: string;
  mapPageTitle: string;
  mapPageSubtitle: string;
  signInBtn: string;
  signOutBtn: string;
  cloudSynced: string;
  guestModeNote: string;
  addFav: string;
  savedFav: string;
  addToPlan: string;
  addedToPlan: string;
  viewOnMap: string;
  directions: string;
  weatherLive: string;
  weatherFallback: string;
  fxTitle: string;
  fxConverter: string;
  routeTipBtn: string;
  routeTipTitle: string;
  routeTipBody: string;
  mapSearchPlaceholder: string;
  myLocation: string;
  locating: string;
  satelliteView: string;
  streetView: string;
  showingPoints: string;
  catAll: string;
  catHistoric: string;
  catCafe: string;
  catPark: string;
  catHotel: string;
  catShopping: string;
  catHealth: string;
  catRegional: string;
  zoneAll: string;
  zoneSur: string;
  zone75: string;
  zoneOfis: string;
  zoneRegion: string;
  sections: Record<string, SectionTranslation>;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  tr: {
    brandSub: 'Diyarbakır',
    menuBtn: 'Menü',
    installApp: 'Uygulamayı Kur',
    installShort: 'Kur',
    menuTitle: 'Helegel Rehber Menüsü',
    menuSubtitle: 'Gitmek istediğiniz bölümü seçin',
    homeBtn: 'Ana Sayfa',
    mapBtn: 'Harita',
    heroEyebrow: 'Diyarbakır Şehir & Bölge Rehberi',
    heroTitle: 'Helegel! Diyarbakır’a Hoş Geldiniz.',
    heroDesc:
      'Havalimanı ve otogar hatlarından Sur İçi yürüyüş rotalarına, Zerzevan & Eğil gezilerinden canlı hava/döviz ve akıllı gezi planlayıcıya kadar her şey tek portalda.',
    heroPrimaryBtn: 'Haritayı Aç',
    heroSecondaryBtn: 'Sur İçi Turları',
    heroPlannerBtn: 'Akıllı Rota Planla',
    statsYears: '8.000+ Yıl Kültür',
    statsCafes: '40+ Seçkin Kafe',
    statsParks: '15+ Büyük Park',
    statsOffline: 'Çevre Rotalar & Canlı Kur',
    guideMenuTitle: 'Rehber Menüsü',
    guideMenuSubtitle: 'Keşfetmek istediğiniz bölümü seçin',
    sectionsCountLabel: 'Bölüm',
    liveMapTitle: 'Diyarbakır & Çevresi Canlı Harita',
    liveMapHint: 'Noktalara dokunarak detayları, favorileri ve yol tarifini görün',
    mapPageTitle: 'Diyarbakır & Yakın Çevre Haritası',
    mapPageSubtitle: 'Sur İçi, yeni şehir ve Zerzevan/Eğil/Malabadi rotaları tek haritada.',
    signInBtn: 'Google Giriş',
    signOutBtn: 'Çıkış',
    cloudSynced: 'Bulut Senkron',
    guestModeNote: 'Favorilerinizi ve gezi planlarınızı bulutta saklamak için Google hesabınızla giriş yapın.',
    addFav: 'Favori',
    savedFav: 'Favoride',
    addToPlan: 'Plana Ekle',
    addedToPlan: 'Planda',
    viewOnMap: 'Haritada Gör',
    directions: 'Yol Tarifi',
    weatherLive: 'Canlı',
    weatherFallback: 'Tahmini',
    fxTitle: 'Güncel Döviz',
    fxConverter: 'TL Çevirici',
    routeTipBtn: 'Günün Rota & Gölge Önerisi',
    routeTipTitle: 'Rota İpucu:',
    routeTipBody:
      'Öğle sıcağında Hasan Paşa Hanı veya Sülüklü Han’ın gölgeli taş avlusunda dinlenin; 16:30 sonrası Keçi Burcu ve On Gözlü Köprü nehir esintisine geçin.',
    mapSearchPlaceholder: 'Haritada mekan ara (Örn: Zerzevan, Forum, Radisson, Ulu Cami)...',
    myLocation: 'Konumum',
    locating: 'Bulunuyor...',
    satelliteView: 'Uydu Görünümü',
    streetView: 'Sokak Haritası',
    showingPoints: 'nokta gösteriliyor',
    catAll: 'Tümü',
    catHistoric: '★ Sur & Tarihi',
    catCafe: 'C · Kafeler',
    catPark: 'P · Parklar',
    catHotel: 'O · Oteller',
    catShopping: 'A · AVM & Eğlence',
    catHealth: '+ · Sağlık',
    catRegional: '◈ · Yakın Çevre',
    zoneAll: 'Şehir Geneli',
    zoneSur: 'Sur İçi',
    zone75: 'Cadde 75',
    zoneOfis: 'Ofis & Forum',
    zoneRegion: 'Bölge Geneli',
    sections: {
      all: {
        label: 'Ana Sayfa',
        shortLabel: 'Ana Sayfa',
        hint: 'Başlangıç & Özet',
        desc: 'Şehir özeti, rehber menüsü ve canlı harita',
      },
      map: {
        label: 'Şehir Haritası',
        shortLabel: 'Harita',
        hint: '75+ Canlı Konum',
        desc: 'Tüm mekanlar ve Google Maps yol tarifi',
      },
      planner: {
        label: 'Akıllı Plan & Favoriler',
        shortLabel: 'Planlayıcı',
        hint: 'Rota Oluştur · Bulut',
        desc: 'Kişisel 1-3 günlük gezi planı ve kayıtlı favoriler',
      },
      regional: {
        label: 'Yakın Çevre Rotaları',
        shortLabel: 'Yakın Çevre',
        hint: 'Zerzevan · Eğil · Malabadi',
        desc: 'Diyarbakır çevresi günübirlik tarih ve doğa turları',
      },
      transit: {
        label: 'Ulaşım & Otobüs',
        shortLabel: 'Ulaşım',
        hint: 'Z2, Z3 · C11, AY',
        desc: 'Havalimanı, otogar hatları ve Diyarkart',
      },
      tours: {
        label: 'Sur Yürüyüş Turları',
        shortLabel: 'Turlar',
        hint: '3 Hazır Rota',
        desc: 'Kaybolmadan gezi ve sesli hikaye modu',
      },
      cafes: {
        label: 'Kafeler (40+)',
        shortLabel: 'Kafeler',
        hint: 'Cadde 75 & Sur',
        desc: 'Diclekent, Winstown, Ofis ve tarihi hanlar',
      },
      parks: {
        label: 'Parklar (15+)',
        shortLabel: 'Parklar',
        hint: 'Millet Bahçesi',
        desc: 'Hevsel Vadisi, Tema Park ve koşu alanları',
      },
      food: {
        label: 'Ne Yenir & Fiyatlar',
        shortLabel: 'Lezzetler',
        hint: 'Ciğer · Kadayıf',
        desc: 'Ortalama fiyatlar ve turist fiyat koruması',
      },
      health: {
        label: 'Sağlık & Acil',
        shortLabel: 'Sağlık',
        hint: '112 · Hastaneler',
        desc: 'Özel/devlet hastaneleri ve nöbetçi eczane',
      },
      housing: {
        label: 'Kiralık Ev & Semtler',
        shortLabel: 'Kiralık Ev',
        hint: 'Kiralar & Semtler',
        desc: 'Semt güvenlik puanları ve Sahibinden',
      },
      phrases: {
        label: 'Yerel Sözlük',
        shortLabel: 'Sözlük',
        hint: 'Kürtçe - Türkçe',
        desc: 'Sesli telaffuzlu günlük esnaf ifadeleri',
      },
      hotels: {
        label: 'Oteller & Konaklama',
        shortLabel: 'Oteller',
        hint: '5 Yıldız · Taş Konak',
        desc: 'Radisson, Mövenpick, Dedeman ve Sur konakları',
      },
      shopping: {
        label: 'AVM, Lunapark & Eğlence',
        shortLabel: 'Eğlence & AVM',
        hint: 'Forum · Lunapark · Çarşı',
        desc: 'AVM, bowling, lunapark ve tarihi alışveriş',
      },
      culture: {
        label: 'Müzeler, Kültür & Fotoğraf',
        shortLabel: 'Kültür & Müze',
        hint: 'İçkale · Dengbêj · Festival',
        desc: 'Müze saatleri, altın saat fotoğraf noktaları ve festivaller',
      },
      budget: {
        label: 'Gezi Bütçesi & Hazırlık',
        shortLabel: 'Bütçe & Bavul',
        hint: 'Maliyet · Bavul Listesi',
        desc: 'TL/USD/EUR bütçe hesaplayıcı ve bavul kontrol listesi',
      },
    },
  },
  en: {
    brandSub: 'Diyarbakır',
    menuBtn: 'Menu',
    installApp: 'Install App',
    installShort: 'Install',
    menuTitle: 'Helegel Guide Menu',
    menuSubtitle: 'Choose a section to explore',
    homeBtn: 'Home',
    mapBtn: 'Map',
    heroEyebrow: 'Diyarbakır City & Regional Guide',
    heroTitle: 'Helegel! Welcome to Diyarbakır.',
    heroDesc:
      'Airport & bus terminal routes, Sur walking trails, Zerzevan & Eğil day trips, live weather & currency rates, plus an AI trip planner in one clean guide.',
    heroPrimaryBtn: 'Open Map',
    heroSecondaryBtn: 'Sur Walking Tours',
    heroPlannerBtn: 'Smart Trip Planner',
    statsYears: '8,000+ Years History',
    statsCafes: '40+ Curated Cafes',
    statsParks: '15+ City Parks',
    statsOffline: 'Regional Trips & Live FX',
    guideMenuTitle: 'Directory Menu',
    guideMenuSubtitle: 'Pick a category to explore',
    sectionsCountLabel: 'Sections',
    liveMapTitle: 'Diyarbakır & Region Live Map',
    liveMapHint: 'Tap any pin for details, favorites, and directions',
    mapPageTitle: 'Diyarbakır & Regional Map',
    mapPageSubtitle: 'Sur Old Town, modern city districts, and Zerzevan/Eğil/Malabadi routes.',
    signInBtn: 'Sign in with Google',
    signOutBtn: 'Sign Out',
    cloudSynced: 'Cloud Synced',
    guestModeNote: 'Sign in with your Google account to save favorites and itineraries to the cloud.',
    addFav: 'Favorite',
    savedFav: 'Saved',
    addToPlan: 'Add to Plan',
    addedToPlan: 'In Plan',
    viewOnMap: 'Show on Map',
    directions: 'Directions',
    weatherLive: 'Live',
    weatherFallback: 'Estimated',
    fxTitle: 'Exchange Rates',
    fxConverter: 'TRY Converter',
    routeTipBtn: 'Today’s Shade & Route Tip',
    routeTipTitle: 'Route Tip:',
    routeTipBody:
      'Rest inside the shaded basalt courtyards of Hasan Paşa Hanı or Sülüklü Han around noon; head to Goat Bastion and Ten-Arched Bridge after 16:30.',
    mapSearchPlaceholder: 'Search places (e.g. Zerzevan, Forum, Radisson, Great Mosque)...',
    myLocation: 'My Location',
    locating: 'Locating...',
    satelliteView: 'Satellite',
    streetView: 'Street Map',
    showingPoints: 'places shown',
    catAll: 'All',
    catHistoric: '★ Sur & Historic',
    catCafe: 'C · Cafes',
    catPark: 'P · Parks',
    catHotel: 'O · Hotels',
    catShopping: 'A · Malls & Fun',
    catHealth: '+ · Healthcare',
    catRegional: '◈ · Day Trips',
    zoneAll: 'City Center',
    zoneSur: 'Sur Old Town',
    zone75: '75th Street',
    zoneOfis: 'Ofis & Forum',
    zoneRegion: 'Full Region',
    sections: {
      all: {
        label: 'Home',
        shortLabel: 'Home',
        hint: 'Overview & Hub',
        desc: 'City overview, directory menu, and live map',
      },
      map: {
        label: 'City Map',
        shortLabel: 'Map',
        hint: '75+ Live Pins',
        desc: 'All landmarks and Google Maps navigation',
      },
      planner: {
        label: 'Smart Planner & Favorites',
        shortLabel: 'Planner',
        hint: 'AI Route · Cloud',
        desc: '1-3 day personalized itinerary and saved places',
      },
      regional: {
        label: 'Regional Day Trips',
        shortLabel: 'Day Trips',
        hint: 'Zerzevan · Eğil · Malabadi',
        desc: 'Heritage & nature routes around Diyarbakır',
      },
      transit: {
        label: 'Transit & Buses',
        shortLabel: 'Transit',
        hint: 'Z2, Z3 · C11, AY',
        desc: 'Airport, bus terminal routes, and Diyarkart',
      },
      tours: {
        label: 'Sur Walking Tours',
        shortLabel: 'Tours',
        hint: '3 Curated Trails',
        desc: 'Self-guided trails with audio story mode',
      },
      cafes: {
        label: 'Cafes (40+)',
        shortLabel: 'Cafes',
        hint: '75th St & Sur',
        desc: 'Diclekent, Winstown, Ofis, and historic hans',
      },
      parks: {
        label: 'Parks (15+)',
        shortLabel: 'Parks',
        hint: 'Hevsel & Parks',
        desc: 'Hevsel Gardens, Tema Park, and running tracks',
      },
      food: {
        label: 'Food & Fair Prices',
        shortLabel: 'Food',
        hint: 'Liver · Kadayif',
        desc: 'Local dishes, average prices, and tourist tips',
      },
      health: {
        label: 'Health & Emergency',
        shortLabel: 'Health',
        hint: '112 · Hospitals',
        desc: 'Public/private hospitals and duty pharmacies',
      },
      housing: {
        label: 'Rentals & Districts',
        shortLabel: 'Housing',
        hint: 'Rents & Safety',
        desc: 'Neighborhood safety ratings and rental guide',
      },
      phrases: {
        label: 'Local Phrasebook',
        shortLabel: 'Phrases',
        hint: 'Kurdish - Turkish',
        desc: 'Everyday expressions with voice pronunciation',
      },
      hotels: {
        label: 'Hotels & Stays',
        shortLabel: 'Hotels',
        hint: '5-Star · Stone Mansions',
        desc: 'Radisson, Mövenpick, Dedeman, and Sur boutiques',
      },
      shopping: {
        label: 'Malls, Amusement & Bazaars',
        shortLabel: 'Malls & Fun',
        hint: 'Forum · Lunapark · Bazaar',
        desc: 'Shopping malls, amusement parks, and old bazaars',
      },
      culture: {
        label: 'Museums, Festivals & Photo Spots',
        shortLabel: 'Culture',
        hint: 'İçkale · Dengbêj · Sunset',
        desc: 'Museum hours, golden-hour viewpoints, and seasonal festivals',
      },
      budget: {
        label: 'Trip Budget & Packing List',
        shortLabel: 'Budget',
        hint: 'Cost Estimator · Checklist',
        desc: 'TRY/USD/EUR trip cost estimator and packing checklist',
      },
    },
  },
  ku: {
    brandSub: 'Amed',
    menuBtn: 'Menu',
    installApp: 'App Saz Bike',
    installShort: 'Sazke',
    menuTitle: 'Menuya Rêbera Helegel',
    menuSubtitle: 'Beşa ku hûn dixwazin bibînin hilbijêrin',
    homeBtn: 'Destpêk',
    mapBtn: 'Nexşe',
    heroEyebrow: 'Rêbera Bajar û Herêma Amedê',
    heroTitle: 'Helegel! Hûn Bi Xêr Hatin Amedê.',
    heroDesc:
      'Ji xetên balafirgeh û otogarê heta gerên Sûrê, ji rêyên Zerzewan û Gêlê heta hewa û nirxên diravê zindî û plansazê rêwîtiyê hemû li vir in.',
    heroPrimaryBtn: 'Nexşeyê Veke',
    heroSecondaryBtn: 'Gerên Nav Sûrê',
    heroPlannerBtn: 'Plana Rêwîtiyê',
    statsYears: '8.000+ Sal Dîrok',
    statsCafes: '40+ Qehwexane',
    statsParks: '15+ Parkên Mezin',
    statsOffline: 'Rêyên Herêmê & Dirav',
    guideMenuTitle: 'Menuya Rêberê',
    guideMenuSubtitle: 'Beşekê hilbijêrin ji bo keşfê',
    sectionsCountLabel: 'Beş',
    liveMapTitle: 'Nexşeya Zindî ya Amed û Herêmê',
    liveMapHint: 'Li ser xalan bitikînin da ku hûrgulî û rêyan bibînin',
    mapPageTitle: 'Nexşeya Amed û Derûdorê',
    mapPageSubtitle: 'Nav Sûr, bajarê nû û rêyên Zerzewan / Gêl / Malabadê li ser yek nexşeyê.',
    signInBtn: 'Bi Google Têkeve',
    signOutBtn: 'Derkeve',
    cloudSynced: 'Ewr Tomarkirî',
    guestModeNote: 'Ji bo ku bijarte û planên xwe li ewrê hilînin bi hesabê Google têkevin.',
    addFav: 'Bijarte',
    savedFav: 'Di Bijarteyan de',
    addToPlan: 'Tevlî Planê Bike',
    addedToPlan: 'Di Planê de',
    viewOnMap: 'Li Nexşeyê Bibîne',
    directions: 'Rê Tarîf',
    weatherLive: 'Zindî',
    weatherFallback: 'Texmînî',
    fxTitle: 'Nirxên Dirav',
    fxConverter: 'Veguhêzê TL',
    routeTipBtn: 'Pêşniyara Sî û Rêya Îro',
    routeTipTitle: 'Têbîniya Rê:',
    routeTipBody:
      'Nîvro di hewşa kevirî ya Xanê Hesen Paşa an Sülüklü Hanê de bêhna xwe vedin; piştî 16:30 herin Birca Bizinê û Pira Dehderî.',
    mapSearchPlaceholder: 'Li nexşeyê bigere (Mînak: Zerzewan, Forum, Radisson, Mizgefta Mezin)...',
    myLocation: 'Cihê Min',
    locating: 'Tê dîtin...',
    satelliteView: 'Dîmena Satelîtê',
    streetView: 'Nexşeya Kolanan',
    showingPoints: 'cih tên nîşandan',
    catAll: 'Hemû',
    catHistoric: '★ Sûr & Dîrok',
    catCafe: 'C · Qehwexane',
    catPark: 'P · Park',
    catHotel: 'O · Otêl',
    catShopping: 'A · AVM & Şahî',
    catHealth: '+ · Tenduristî',
    catRegional: '◈ · Derûdora Amedê',
    zoneAll: 'Navenda Bajar',
    zoneSur: 'Nav Sûr',
    zone75: 'Kolana 75',
    zoneOfis: 'Ofîs & Forum',
    zoneRegion: 'Tevahiya Herêmê',
    sections: {
      all: {
        label: 'Destpêk',
        shortLabel: 'Destpêk',
        hint: 'Kurte & Navend',
        desc: 'Kurteya bajar, menuya rêber û nexşeya zindî',
      },
      map: {
        label: 'Nexşeya Bajar',
        shortLabel: 'Nexşe',
        hint: '75+ Cihên Zindî',
        desc: 'Hemû cih û rêtarîfa Google Maps',
      },
      planner: {
        label: 'Plansaz & Bijarte',
        shortLabel: 'Plansaz',
        hint: 'Rê Çêke · Ewr',
        desc: 'Plana gera 1-3 rojî û cihên bijarte',
      },
      regional: {
        label: 'Rêyên Derûdorê',
        shortLabel: 'Derûdor',
        hint: 'Zerzewan · Gêl · Malabad',
        desc: 'Gerên dîrok û xwezayê li derdora Amedê',
      },
      transit: {
        label: 'Veguhastin & Otobûs',
        shortLabel: 'Veguhastin',
        hint: 'Z2, Z3 · C11, AY',
        desc: 'Xetên balafirgeh, otogar û Diyarkart',
      },
      tours: {
        label: 'Gerên Nav Sûrê',
        shortLabel: 'Gerên Sûrê',
        hint: '3 Rêyên Amade',
        desc: 'Gera bê windabûn û moda çîrokê',
      },
      cafes: {
        label: 'Qehwexane (40+)',
        shortLabel: 'Qehwexane',
        hint: 'Kolana 75 & Sûr',
        desc: 'Diclekent, Winstown, Ofîs û xanên dîrokî',
      },
      parks: {
        label: 'Park (15+)',
        shortLabel: 'Park',
        hint: 'Baxçeyên Hewselê',
        desc: 'Hewsel, Tema Park û qadên werzîşê',
      },
      food: {
        label: 'Xwarin & Biha',
        shortLabel: 'Xwarin',
        hint: 'Cîger · Qedeyîf',
        desc: 'Bihayên navîn û parastina geştiyaran',
      },
      health: {
        label: 'Tenduristî & Lezgîn',
        shortLabel: 'Tenduristî',
        hint: '112 · Nexweşxane',
        desc: 'Nexweşxaneyên dewlet û taybet û dermanxane',
      },
      housing: {
        label: 'Xanîyên Kirê & Tax',
        shortLabel: 'Xanî',
        hint: 'Kirê & Ewlehî',
        desc: 'Nirxên kirê û rewşa taxên bajêr',
      },
      phrases: {
        label: 'Ferhenga Herêmî',
        shortLabel: 'Ferheng',
        hint: 'Kurdî - Tirkî',
        desc: 'Gotinên rojane bi bilêvkirina dengî',
      },
      hotels: {
        label: 'Otêl & Mayîn',
        shortLabel: 'Otêl',
        hint: '5 Stêrk · Qesrên Kevir',
        desc: 'Radisson, Mövenpick, Dedeman û qesrên Sûrê',
      },
      shopping: {
        label: 'AVM, Lunapark & Bazar',
        shortLabel: 'AVM & Şahî',
        hint: 'Forum · Lunapark · Bazar',
        desc: 'Navendên kirînê, lunapark û bazarên kevn',
      },
      culture: {
        label: 'Muze, Çand & Wênekêşî',
        shortLabel: 'Çand & Muze',
        hint: 'İçkale · Dengbêj · Festîval',
        desc: 'Saetên muzeyan, xalên rojavabûnê û festîvalên bajêr',
      },
      budget: {
        label: 'Budçe & Lîsteya Amadekarîyê',
        shortLabel: 'Budçe',
        hint: 'Mesref · Lîsteya Çenteyê',
        desc: 'Hesabkerê mesrefa gerê û lîsteya amadekarîyê',
      },
    },
  },
};
