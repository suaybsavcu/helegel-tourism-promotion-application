import React, { useState } from 'react';
import { Navbar, ALL_SECTIONS } from './components/Navbar';
import { InteractiveMap } from './components/InteractiveMap';
import { TransitGuide } from './components/TransitGuide';
import { SurTours } from './components/SurTours';
import { RegionalRoutesGuide } from './components/RegionalRoutesGuide';
import { SmartPlannerGuide } from './components/SmartPlannerGuide';
import { CafeDirectory } from './components/CafeDirectory';
import { ParksDirectory } from './components/ParksDirectory';
import { GastronomyGuide } from './components/GastronomyGuide';
import { HealthcareGuide } from './components/HealthcareGuide';
import { HousingGuide } from './components/HousingGuide';
import { Phrasebook } from './components/Phrasebook';
import { HotelsGuide } from './components/HotelsGuide';
import { ShoppingEntertainmentGuide } from './components/ShoppingEntertainmentGuide';
import { WeatherWidget } from './components/WeatherWidget';
import { CultureEventsGuide } from './components/CultureEventsGuide';
import { BudgetChecklistGuide } from './components/BudgetChecklistGuide';
import { AndroidStudioModal } from './components/AndroidStudioModal';
import { useLanguage } from './contexts/LanguageContext';
import { useTravelCloud } from './contexts/TravelCloudContext';
import { CategoryType, LocationItem } from './types';
import {
  MapPin,
  ChevronRight,
  ArrowLeft,
  Map,
  Sparkles,
  AlertCircle,
  X,
} from 'lucide-react';

export default function App() {
  const { t } = useLanguage();
  const { toastMessage, authError, clearAuthError } = useTravelCloud();

  const [activeTab, setActiveTab] = useState<string>('all');
  const [mapCategory, setMapCategory] = useState<CategoryType>('all');
  const [selectedTourId, setSelectedTourId] = useState<string | null>('ekspres-sur');
  const [focusedLocation, setFocusedLocation] = useState<LocationItem | null>(null);
  const [isAndroidModalOpen, setIsAndroidModalOpen] = useState<boolean>(false);

  const navigateToTab = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTourOnMap = (tourId: string) => {
    setFocusedLocation(null);
    setSelectedTourId(tourId);
    setMapCategory('historic');
    if (activeTab === 'all') {
      const mapElement = document.getElementById('helegel-map-section');
      if (mapElement) {
        mapElement.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleFocusLocationOnMap = (loc: LocationItem) => {
    setFocusedLocation(loc);
    setMapCategory(loc.category);
    setActiveTab('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentSectionMeta = ALL_SECTIONS.find((s) => s.id === activeTab);
  const directoryCards = ALL_SECTIONS.filter((s) => s.id !== 'all');

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      {/* Top Bar & Floating Dark-Amber Mobile Dock */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={navigateToTab}
        onOpenAndroidGuide={() => setIsAndroidModalOpen(true)}
      />

      {/* Non-intrusive Feedback Toast & Auth Notice */}
      {toastMessage && (
        <div className="fixed bottom-24 lg:bottom-6 right-4 z-50 bg-stone-900 text-amber-300 text-xs font-bold px-4 py-2.5 rounded-xl shadow-xl border border-stone-700 max-w-xs">
          {toastMessage}
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-7">
        {authError && (
          <div className="bg-amber-50 border border-amber-300 text-amber-950 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="font-semibold">{authError}</span>
            </div>
            <button onClick={clearAuthError} className="p-1 text-amber-800 hover:text-amber-950">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Back / Orientation Bar when inside any sub-section */}
        {activeTab !== 'all' && currentSectionMeta && (
          <div className="bg-white rounded-2xl px-4 py-3 border border-stone-200 shadow-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                onClick={() => navigateToTab('all')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{t.homeBtn}</span>
              </button>
              <span className="text-stone-300">/</span>
              <span className="text-xs sm:text-sm font-bold text-stone-900 truncate">
                {t.sections[currentSectionMeta.id]?.label || currentSectionMeta.id}
              </span>
            </div>

            {activeTab !== 'map' && (
              <button
                onClick={() => navigateToTab('map')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors shrink-0"
              >
                <Map className="w-3.5 h-3.5" />
                <span>{t.mapBtn}</span>
              </button>
            )}
          </div>
        )}

        {/* Live Weather & Currency Bar on Home */}
        {activeTab === 'all' && <WeatherWidget />}

        {/* Tab 1: Clean Tour-App Home Screen */}
        {activeTab === 'all' && (
          <div className="space-y-8">
            {/* Airy, Uncluttered Welcome Hero */}
            <div className="rounded-3xl bg-stone-900 text-stone-100 p-6 sm:p-9 border border-stone-800 shadow-lg">
              <div className="max-w-2xl space-y-3.5">
                <div className="text-[11px] font-bold tracking-widest text-amber-400 uppercase">
                  {t.heroEyebrow}
                </div>

                <h1 className="text-2xl sm:text-4xl font-serif-title font-bold text-white tracking-tight leading-tight">
                  {t.heroTitle}
                </h1>

                <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">{t.heroDesc}</p>

                {/* Primary Actions */}
                <div className="pt-1 flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => navigateToTab('map')}
                    className="px-4 py-2.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <Map className="w-4 h-4" />
                    <span>{t.heroPrimaryBtn}</span>
                  </button>
                  <button
                    onClick={() => navigateToTab('tours')}
                    className="px-4 py-2.5 text-xs font-semibold bg-stone-800 hover:bg-stone-700 text-stone-100 rounded-xl border border-stone-700 transition-colors flex items-center gap-1.5"
                  >
                    <MapPin className="w-4 h-4 text-amber-400" />
                    <span>{t.heroSecondaryBtn}</span>
                  </button>
                  <button
                    onClick={() => navigateToTab('planner')}
                    className="px-4 py-2.5 text-xs font-semibold bg-stone-800 hover:bg-stone-700 text-amber-300 rounded-xl border border-amber-500/40 transition-colors flex items-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>{t.heroPlannerBtn}</span>
                  </button>
                </div>
              </div>

              {/* Subtle Single-Line Summary Strip */}
              <div className="mt-6 pt-4 border-t border-stone-800/80 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-stone-400">
                <span className="text-amber-400 font-bold">{t.statsYears}</span>
                <span aria-hidden="true">·</span>
                <span className="text-white font-semibold">{t.statsCafes}</span>
                <span aria-hidden="true">·</span>
                <span className="text-white font-semibold">{t.statsParks}</span>
                <span aria-hidden="true">·</span>
                <span className="text-amber-400 font-bold">{t.statsOffline}</span>
              </div>
            </div>

            {/* Eye-Catching Visual Menu Grid ("Ne Nerede?") */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl sm:text-2xl font-serif-title font-bold text-stone-900">
                    {t.guideMenuTitle}
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">{t.guideMenuSubtitle}</p>
                </div>
                <span className="text-[11px] font-bold text-amber-900 bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-200">
                  {directoryCards.length} {t.sectionsCountLabel}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                {directoryCards.map((card) => {
                  const Icon = card.icon;
                  const meta = t.sections[card.id];
                  return (
                    <button
                      key={card.id}
                      onClick={() => navigateToTab(card.id)}
                      className="group bg-white hover:bg-amber-50/40 rounded-2xl p-4 sm:p-5 border border-stone-200 hover:border-amber-500 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all text-left flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className={`p-2.5 sm:p-3 rounded-xl shadow-xs ${card.iconBox}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <ChevronRight className="w-4 h-4 text-stone-300 group-hover:text-amber-700 group-hover:translate-x-0.5 transition-all" />
                      </div>

                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-stone-900 group-hover:text-amber-900 leading-tight">
                          {meta?.label || card.id}
                        </h3>
                        <p className="text-[11px] sm:text-xs font-medium text-stone-500 mt-1">
                          {meta?.hint || ''}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Interactive Map Section right on Home */}
            <section id="helegel-map-section" className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h2 className="text-xl sm:text-2xl font-serif-title font-bold text-stone-900">
                  {t.liveMapTitle}
                </h2>
                <span className="text-xs text-stone-500">{t.liveMapHint}</span>
              </div>

              <InteractiveMap
                selectedCategory={mapCategory}
                onSelectCategory={setMapCategory}
                selectedTourId={selectedTourId}
                focusedLocation={focusedLocation}
              />
            </section>
          </div>
        )}

        {/* Dedicated Map Tab */}
        {activeTab === 'map' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl lg:text-3xl font-serif-title font-bold text-stone-900">
                {t.mapPageTitle}
              </h2>
              <p className="mt-1 text-sm text-stone-600">{t.mapPageSubtitle}</p>
            </div>
            <InteractiveMap
              selectedCategory={mapCategory}
              onSelectCategory={(cat) => {
                setFocusedLocation(null);
                setMapCategory(cat);
              }}
              selectedTourId={selectedTourId}
              focusedLocation={focusedLocation}
            />
          </div>
        )}

        {/* Smart Planner & Cloud Favorites */}
        {activeTab === 'planner' && (
          <SmartPlannerGuide onFocusLocationOnMap={handleFocusLocationOnMap} />
        )}

        {/* Regional Day Trips */}
        {activeTab === 'regional' && (
          <RegionalRoutesGuide onFocusLocationOnMap={handleFocusLocationOnMap} />
        )}

        {/* Transit Guide Detailed View */}
        {activeTab === 'transit' && <TransitGuide />}

        {/* Sur Tours Detailed View */}
        {activeTab === 'tours' && (
          <div className="space-y-6">
            <InteractiveMap
              selectedCategory="historic"
              onSelectCategory={setMapCategory}
              selectedTourId={selectedTourId}
              focusedLocation={focusedLocation}
            />
            <SurTours
              onSelectTourOnMap={handleSelectTourOnMap}
              selectedTourId={selectedTourId}
            />
          </div>
        )}

        {/* 40+ Cafes Directory */}
        {activeTab === 'cafes' && (
          <CafeDirectory onFocusLocationOnMap={handleFocusLocationOnMap} />
        )}

        {/* 15+ Parks Directory */}
        {activeTab === 'parks' && (
          <ParksDirectory onFocusLocationOnMap={handleFocusLocationOnMap} />
        )}

        {/* Gastronomy & Price Transparency */}
        {activeTab === 'food' && <GastronomyGuide />}

        {/* Healthcare & Hospitals */}
        {activeTab === 'health' && <HealthcareGuide />}

        {/* Housing & Sahibinden Links */}
        {activeTab === 'housing' && <HousingGuide />}

        {/* Language Phrase Cards */}
        {activeTab === 'phrases' && <Phrasebook />}

        {/* Hotels & Accommodation */}
        {activeTab === 'hotels' && (
          <HotelsGuide onFocusLocationOnMap={handleFocusLocationOnMap} />
        )}

        {/* Malls, Lunapark, Entertainment & Shopping */}
        {activeTab === 'shopping' && (
          <ShoppingEntertainmentGuide onFocusLocationOnMap={handleFocusLocationOnMap} />
        )}

        {/* Museums, Festivals & Golden-Hour Photo Spots */}
        {activeTab === 'culture' && (
          <CultureEventsGuide onFocusLocationOnMap={handleFocusLocationOnMap} />
        )}

        {/* Trip Budget Calculator & Packing Checklist */}
        {activeTab === 'budget' && <BudgetChecklistGuide />}
      </main>

      {/* Footer (extra bottom padding on mobile for floating dock) */}
      <footer className="mt-14 bg-stone-900 text-stone-300 border-t border-stone-800 pt-10 pb-28 lg:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <span className="font-serif-title text-2xl font-bold text-white tracking-tight">
                HELEGEL
              </span>
              <p className="text-xs text-stone-400 leading-relaxed">
                Diyarbakır’a ilk kez gelen turistler, memurlar, öğrenciler ve misafirler için hazırlanmış bağımsız, güvenilir şehir ve bölge portalı.
              </p>
              <div className="text-[11px] text-amber-400 font-medium">
                TR · EN · KU · Bulut & Akıllı Planlayıcı
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
                Hızlı Erişim
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button onClick={() => navigateToTab('regional')} className="hover:text-amber-400 transition-colors">
                    Zerzevan, Eğil & Malabadi Rotaları
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateToTab('planner')} className="hover:text-amber-400 transition-colors">
                    Akıllı Gezi Planlayıcı & Favoriler
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateToTab('transit')} className="hover:text-amber-400 transition-colors">
                    Havalimanı (Z2, Z3) & Otogar (C11, AY, A1)
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateToTab('tours')} className="hover:text-amber-400 transition-colors">
                    Sur İçi Yürüyüş Rotaları
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateToTab('cafes')} className="hover:text-amber-400 transition-colors">
                    Cadde 75 & Winstown 40+ Kafe
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateToTab('hotels')} className="hover:text-amber-400 transition-colors">
                    Oteller & Tarihi Sur Konakları
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateToTab('shopping')} className="hover:text-amber-400 transition-colors">
                    AVM, Lunapark & Çarşılar
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
                Kritik Şehir Hatları
              </h4>
              <ul className="space-y-2 text-xs text-stone-400">
                <li><strong className="text-white">Acil Çağrı (Ambulans/Polis):</strong> 112</li>
                <li><strong className="text-white">Diyarbakır Zabıta:</strong> 153</li>
                <li><strong className="text-white">Alo Turizm & Yabancılar:</strong> 157</li>
                <li><strong className="text-white">Diyarbakır Havalimanı:</strong> 0 (412) 248 83 83</li>
                <li><strong className="text-white">DİŞTİ Şehirlerarası Otogar:</strong> 0 (412) 237 01 01</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
                Mobil & Android Studio
              </h4>
              <p className="text-xs text-stone-400 leading-relaxed mb-3">
                Helegel’i telefonunuza yükleyebilir veya Capacitor ile Android Studio ve Xcode (Swift) üzerinde native APK/IPA olarak derleyebilirsiniz.
              </p>
              <button
                onClick={() => setIsAndroidModalOpen(true)}
                className="px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-amber-400 text-xs font-bold rounded-lg border border-stone-700 transition-colors"
              >
                Kurulum Kılavuzunu Aç
              </button>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone-500 gap-2">
            <span>© 2026 Helegel — Diyarbakır Şehir & Bölge Portalı.</span>
            <span>OpenStreetMap · Open-Meteo · Firebase Cloud</span>
          </div>
        </div>
      </footer>

      {/* Android Studio & PWA Guide Modal */}
      <AndroidStudioModal
        isOpen={isAndroidModalOpen}
        onClose={() => setIsAndroidModalOpen(false)}
      />
    </div>
  );
}
