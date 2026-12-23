import React, { useState } from 'react';
import { LOCATIONS } from '../data/places';
import { ItineraryStop, LocationItem, TripItinerary } from '../types';
import { useTravelCloud } from '../contexts/TravelCloudContext';
import { useLanguage } from '../contexts/LanguageContext';
import { plannerErrorMessage, readJsonBody } from '../lib/plannerErrorMessages';
import {
  Sparkles,
  Heart,
  Calendar,
  Clock,
  MapPin,
  Trash2,
  BookmarkCheck,
  LogIn,
  AlertCircle,
  Loader2,
  ListChecks,
  Compass,
  Plus,
} from 'lucide-react';

interface SmartPlannerGuideProps {
  onFocusLocationOnMap?: (loc: LocationItem) => void;
}

const INTEREST_OPTIONS = [
  { id: 'historic', labelTr: 'Sur & Tarih', labelEn: 'History & Sur', labelKu: 'Dîrok & Sûr' },
  { id: 'food', labelTr: 'Gastronomi & Ciğer', labelEn: 'Food & Liver', labelKu: 'Xwarin & Cîger' },
  { id: 'cafe', labelTr: 'Kafe & Hanlar', labelEn: 'Cafes & Hans', labelKu: 'Qehwexane & Xan' },
  { id: 'park', labelTr: 'Park & Hevsel', labelEn: 'Parks & Nature', labelKu: 'Park & Xweza' },
  { id: 'shopping', labelTr: 'Çarşı & AVM', labelEn: 'Bazaars & Malls', labelKu: 'Bazar & AVM' },
  { id: 'regional', labelTr: 'Yakın Çevre', labelEn: 'Day Trips', labelKu: 'Derûdor' },
];

function buildQuickTemplateItinerary(days: number, includeRegional: boolean): {
  title: string;
  stops: ItineraryStop[];
} {
  const baseStops: ItineraryStop[] = [
    {
      day: 1,
      time: '09:00',
      title: 'Hasan Paşa Hanı & Ulu Cami Sabah Başlangıcı',
      locationId: 'hasan-pasa-hani',
      category: 'historic',
      tip: 'Sıcak basmadan tarihi bazalt avluda serpme kahvaltı ile güne başlayın.',
    },
    {
      day: 1,
      time: '11:00',
      title: 'Dört Ayaklı Minare & Sur İçi Sokakları',
      locationId: 'dort-ayakli-minare',
      category: 'historic',
      tip: 'Gazi Caddesi ve Sur kiliseleri yürüyüş aksında fotoğraf molası.',
    },
    {
      day: 1,
      time: '13:30',
      title: 'Sülüklü Han’da Gölgeli Öğle & Menengiç Molası',
      locationId: 'suluklu-han',
      category: 'cafe',
      tip: 'Öğle sıcağında serin taş avlu altında menengiç kahvesi için.',
    },
    {
      day: 1,
      time: '17:00',
      title: 'Keçi Burcu & On Gözlü Köprü Günbatımı',
      locationId: 'on-gozlu-kopru',
      category: 'historic',
      tip: 'Hevsel Bahçeleri manzarasında gün batımı ve Dicle kıyısı esintisi.',
    },
    {
      day: 2,
      time: '09:30',
      title: includeRegional ? 'Zerzevan Kalesi & Mithras Tapınağı' : 'İçkale Müze Kompleksi & St. George',
      locationId: includeRegional ? 'zerzevan-kalesi' : 'ickale-muzesi',
      category: includeRegional ? 'regional' : 'historic',
      tip: includeRegional
        ? 'Mardin yolu 45. km; sabah serinliğinde yeraltı Mithras Tapınağı gezisi.'
        : 'Sur’un doğduğu noktada arkeoloji müzesi ve Hazreti Süleyman Camii.',
    },
    {
      day: 2,
      time: '14:00',
      title: 'Forum Diyarbakır / Cadde 75 Dinlenme & Kahve',
      locationId: 'forum-diyarbakir-avm',
      category: 'shopping',
      tip: 'Öğlen klimalı alışveriş veya 75. Yol 3. nesil kahvecilerinde mola.',
    },
    {
      day: 2,
      time: '18:30',
      title: 'Park 75 Lunapark & Cadde 75 Akşam Yürüyüşü',
      locationId: 'diyarbakir-lunapark-kayapinar',
      category: 'shopping',
      tip: 'Modern Kayapınar bulvarlarında akşam canlılığı.',
    },
    {
      day: 3,
      time: '09:00',
      title: includeRegional ? 'Eğil Peygamber Kabirleri & Tekne Turu' : 'Hevsel Ekolojik Vadisi Yürüyüşü',
      locationId: includeRegional ? 'egil-peygamber-kabirleri' : 'hevsel-eko-park',
      category: includeRegional ? 'regional' : 'park',
      tip: includeRegional
        ? 'Dicle Baraj Gölü üzerinde tekne turu ve Asur kaya mezarları.'
        : 'Sabah kuş sesleri eşliğinde UNESCO Hevsel yürüyüşü.',
    },
    {
      day: 3,
      time: '15:30',
      title: 'Tarihi Bakırcılar & Peynirciler Çarşısı',
      locationId: 'bakircilar-yanik-carsi',
      category: 'shopping',
      tip: 'Dönüş öncesi örgü peynir, sumak ve bakır hediyelik alışverişi.',
    },
  ];

  return {
    title: `${days} Günlük Diyarbakır Klasik Rotası`,
    stops: baseStops.filter((s) => s.day <= days),
  };
}

export const SmartPlannerGuide: React.FC<SmartPlannerGuideProps> = ({
  onFocusLocationOnMap,
}) => {
  const { lang, t } = useLanguage();
  const {
    user,
    signInWithGoogle,
    favorites,
    toggleFavorite,
    itineraries,
    saveItinerary,
    deleteItinerary,
    quickStops,
    removeQuickStop,
    clearQuickStops,
  } = useTravelCloud();

  const [subTab, setSubTab] = useState<'builder' | 'favorites' | 'saved'>('builder');
  const [days, setDays] = useState<number>(2);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'historic',
    'food',
    'cafe',
  ]);
  const [includeRegional, setIncludeRegional] = useState<boolean>(true);
  const [loadingAi, setLoadingAi] = useState<boolean>(false);
  const [plannerError, setPlannerError] = useState<string | null>(null);
  const [generatedPlan, setGeneratedPlan] = useState<{
    title: string;
    days: number;
    interestsSummary: string;
    stops: ItineraryStop[];
    source: 'ai' | 'template';
  } | null>(null);
  const [customPlanTitle, setCustomPlanTitle] = useState<string>('Kişisel Diyarbakır Listem');
  const [savingPlan, setSavingPlan] = useState<boolean>(false);

  const toggleInterest = (id: string) => {
    setSelectedInterests((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const handleGenerateAiPlan = async () => {
    setLoadingAi(true);
    setPlannerError(null);
    try {
      const compactPlaces = LOCATIONS.filter((l) =>
        includeRegional ? true : l.category !== 'regional'
      ).map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        zone: p.zone,
        popularFor: p.popularFor,
      }));

      const res = await fetch('/api/plan-itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          days,
          interests: selectedInterests,
          lang,
          includeRegional,
          availablePlaces: compactPlaces,
        }),
      });

      const data = (await readJsonBody<{
        error?: string;
        code?: string;
        title?: string;
        days?: number;
        interestsSummary?: string;
        stops?: ItineraryStop[];
      }>(res)) ?? {};

      if (!res.ok) {
        // Developer-facing English text stays in the console; visitors see a localized message.
        if (data.error) console.warn(`Planner API ${res.status} ${data.code ?? ''}: ${data.error}`);
        setPlannerError(plannerErrorMessage(data.code, lang, res.status));
        return;
      }

      if (!data.stops || data.stops.length === 0) {
        setPlannerError(plannerErrorMessage('NO_STOPS', lang));
        return;
      }

      setGeneratedPlan({
        title: data.title || `${days} Günlük Diyarbakır Planı`,
        days: data.days || days,
        interestsSummary: data.interestsSummary || selectedInterests.join(', '),
        stops: data.stops,
        source: 'ai',
      });
    } catch (err) {
      // Network failure (offline, DNS, CORS): no HTTP status to report.
      console.warn('Planner request failed:', err);
      setPlannerError(plannerErrorMessage(undefined, lang));
    } finally {
      setLoadingAi(false);
    }
  };

  const handleBuildTemplatePlan = () => {
    setPlannerError(null);
    const tpl = buildQuickTemplateItinerary(days, includeRegional);
    setGeneratedPlan({
      title: tpl.title,
      days,
      interestsSummary: selectedInterests.join(', '),
      stops: tpl.stops,
      source: 'template',
    });
  };

  const handleSaveGeneratedPlan = async () => {
    if (!generatedPlan) return;
    setSavingPlan(true);
    try {
      const savedId = await saveItinerary({
        title: generatedPlan.title,
        days: generatedPlan.days,
        lang,
        interestsSummary: generatedPlan.interestsSummary,
        stops: generatedPlan.stops,
      });
      if (savedId) {
        setSubTab('saved');
      }
    } finally {
      setSavingPlan(false);
    }
  };

  const handleSaveQuickStops = async () => {
    if (quickStops.length === 0) return;
    setSavingPlan(true);
    try {
      const maxDay = Math.max(...quickStops.map((s) => s.day), 1);
      const savedId = await saveItinerary({
        title: customPlanTitle.trim() || 'Kişisel Diyarbakır Listem',
        days: Math.min(Math.max(maxDay, 1), 5),
        lang,
        interestsSummary: 'Manuel Seçilen Mekanlar',
        stops: quickStops,
      });
      if (savedId) {
        clearQuickStops();
        setSubTab('saved');
      }
    } finally {
      setSavingPlan(false);
    }
  };

  const focusStopById = (locationId: string) => {
    const loc = LOCATIONS.find((l) => l.id === locationId);
    if (loc && onFocusLocationOnMap) {
      onFocusLocationOnMap(loc);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Cloud Auth Status Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800">
            <Sparkles className="w-4 h-4" />
            <span>Akıllı Planlayıcı & Bulut Seyahat Defteri</span>
          </div>
          <h2 className="mt-1 text-2xl lg:text-3xl font-serif-title font-bold text-stone-900">
            Kişisel Gezi Planı & Favorilerim
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Gün sayısı ve ilgi alanınıza göre ısı/gölge duyarlı rota oluşturun; favori mekanlarınızı ve planlarınızı bulutta saklayın.
          </p>
        </div>

        {/* Cloud Account Box */}
        <div className="bg-white rounded-2xl p-3.5 border border-stone-200 shadow-xs flex items-center gap-3 shrink-0">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-900 font-bold flex items-center justify-center text-sm">
                {(user.displayName || 'G')[0].toUpperCase()}
              </div>
              <div>
                <div className="text-xs font-bold text-stone-900">{user.displayName}</div>
                <div className="text-[11px] font-semibold text-emerald-700">
                  ● {t.cloudSynced} ({favorites.length} fav · {itineraries.length} plan)
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <p className="text-[11px] text-stone-600 max-w-[220px]">{t.guestModeNote}</p>
              <button
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-stone-900 hover:bg-stone-800 text-amber-400 text-xs font-bold rounded-xl transition-colors shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t.signInBtn}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Clean Inner Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setSubTab('builder')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
            subTab === 'builder'
              ? 'bg-stone-900 text-amber-400 shadow-xs'
              : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Akıllı Rota Oluşturucu</span>
          {quickStops.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded bg-amber-500 text-stone-950 text-[10px]">
              +{quickStops.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setSubTab('favorites')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
            subTab === 'favorites'
              ? 'bg-stone-900 text-amber-400 shadow-xs'
              : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
          }`}
        >
          <Heart className="w-3.5 h-3.5" />
          <span>Favori Mekanlarım ({favorites.length})</span>
        </button>

        <button
          onClick={() => setSubTab('saved')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
            subTab === 'saved'
              ? 'bg-stone-900 text-amber-400 shadow-xs'
              : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
          }`}
        >
          <BookmarkCheck className="w-3.5 h-3.5" />
          <span>Kayıtlı Planlarım ({itineraries.length})</span>
        </button>
      </div>

      {/* TAB 1: BUILDER */}
      {subTab === 'builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Column */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-5">
              <div>
                <label className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
                  <Calendar className="w-4 h-4 text-amber-700" />
                  <span>Gezi Süresi</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDays(d)}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        days === d
                          ? 'bg-stone-900 text-amber-400 border-stone-900 shadow-xs'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {d} Gün
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block mb-2.5">
                  İlgi Alanlarınız
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {INTEREST_OPTIONS.map((opt) => {
                    const active = selectedInterests.includes(opt.id);
                    const label =
                      lang === 'en' ? opt.labelEn : lang === 'ku' ? opt.labelKu : opt.labelTr;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleInterest(opt.id)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold border text-left transition-all ${
                          active
                            ? 'bg-amber-50 border-amber-500 text-amber-950 font-bold'
                            : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer">
                <div className="flex items-center gap-2 text-xs font-semibold text-stone-800">
                  <Compass className="w-4 h-4 text-amber-700" />
                  <span>Zerzevan / Eğil gibi Yakın Çevre Rotalarını Dahil Et</span>
                </div>
                <input
                  type="checkbox"
                  checked={includeRegional}
                  onChange={(e) => setIncludeRegional(e.target.checked)}
                  className="w-4 h-4 accent-amber-600"
                />
              </label>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleGenerateAiPlan()}
                  disabled={loadingAi}
                  className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-stone-950 text-xs font-extrabold flex items-center justify-center gap-2 shadow-xs transition-colors"
                >
                  {loadingAi ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Diyarbakır Rotanız Hazırlanıyor...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Yapay Zeka ile Akıllı Rota Oluştur</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleBuildTemplatePlan}
                  className="w-full py-2.5 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <ListChecks className="w-4 h-4 text-stone-600" />
                  <span>Hazır Şablon ile Anında Rota Çıkar</span>
                </button>
              </div>

              {plannerError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">
                      {lang === 'en'
                        ? 'AI planner could not respond'
                        : lang === 'ku'
                          ? 'Plansaziya AI nikarîbû bersiv bide'
                          : 'AI Planlayıcı Yanıt Veremedi'}
                    </div>
                    <p className="mt-0.5 text-[11px] opacity-90">{plannerError}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Manual Stops Basket */}
            <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-amber-700" />
                  <span>Mekanlardan Eklediklerim ({quickStops.length})</span>
                </h3>
                {quickStops.length > 0 && (
                  <button
                    onClick={clearQuickStops}
                    className="text-[11px] font-semibold text-stone-500 hover:text-red-700"
                  >
                    Temizle
                  </button>
                )}
              </div>

              {quickStops.length === 0 ? (
                <p className="text-xs text-stone-500 leading-relaxed">
                  Kafeler, Parklar, Oteller veya Yakın Çevre kartlarındaki <strong>“+ Plana Ekle”</strong> butonunu kullanarak kendi özel listenizi oluşturabilirsiniz.
                </p>
              ) : (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={customPlanTitle}
                    onChange={(e) => setCustomPlanTitle(e.target.value)}
                    placeholder="Plan adı..."
                    className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs font-semibold text-stone-900"
                  />
                  <div className="space-y-1.5 max-h-52 overflow-y-auto">
                    {quickStops.map((stop) => (
                      <div
                        key={stop.locationId}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-stone-50 border border-stone-100 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-stone-900 truncate">{stop.title}</div>
                          <div className="text-[11px] text-stone-500">
                            Gün {stop.day} · {stop.time}
                          </div>
                        </div>
                        <button
                          onClick={() => removeQuickStop(stop.locationId)}
                          className="p-1 text-stone-400 hover:text-red-600"
                          aria-label="Kaldır"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleSaveQuickStops()}
                    disabled={savingPlan}
                    className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-400 text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <BookmarkCheck className="w-4 h-4" />
                    <span>Özel Listeyi Buluta Kaydet</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Generated Itinerary Output Column */}
          <div className="lg:col-span-7">
            {generatedPlan ? (
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-stone-200 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                      {generatedPlan.source === 'ai' ? 'Yapay Zeka Rotası' : 'Hazır Kürasyon Rotası'} ·{' '}
                      {generatedPlan.days} Gün
                    </div>
                    <h3 className="text-lg sm:text-xl font-serif-title font-bold text-stone-900">
                      {generatedPlan.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleSaveGeneratedPlan()}
                    disabled={savingPlan}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-400 text-xs font-bold transition-colors shrink-0"
                  >
                    <BookmarkCheck className="w-4 h-4" />
                    <span>{user ? 'Planı Buluta Kaydet' : 'Giriş Yap & Kaydet'}</span>
                  </button>
                </div>

                <div className="space-y-6">
                  {Array.from({ length: generatedPlan.days }, (_, idx) => idx + 1).map((dayNum) => {
                    const dayStops = generatedPlan.stops.filter((s) => s.day === dayNum);
                    if (dayStops.length === 0) return null;
                    return (
                      <div key={dayNum} className="space-y-3">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-stone-900 bg-amber-100 inline-block px-3 py-1 rounded-lg">
                          {dayNum}. Gün Programı
                        </div>
                        <div className="space-y-2.5">
                          {dayStops.map((stop, i) => (
                            <div
                              key={`${dayNum}-${stop.locationId}-${i}`}
                              className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 flex items-start justify-between gap-3"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>{stop.time}</span>
                                </div>
                                <h4 className="text-sm font-bold text-stone-900">{stop.title}</h4>
                                {stop.tip && (
                                  <p className="text-xs text-stone-600 leading-relaxed">{stop.tip}</p>
                                )}
                              </div>

                              {onFocusLocationOnMap && (
                                <button
                                  onClick={() => focusStopById(stop.locationId)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 hover:border-amber-500 text-xs font-semibold text-stone-700 hover:text-amber-900 shrink-0"
                                >
                                  <MapPin className="w-3.5 h-3.5" />
                                  <span>Harita</span>
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-8 border border-dashed border-stone-300 text-center space-y-3 flex flex-col items-center justify-center min-h-[340px]">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-stone-900">
                  Size Özel Diyarbakır Rotası Oluşturun
                </h3>
                <p className="text-xs text-stone-500 max-w-md leading-relaxed">
                  Soldan gün sayısını ve ilgi alanlarınızı seçip <strong>“Yapay Zeka ile Akıllı Rota Oluştur”</strong> veya <strong>“Hazır Şablon”</strong> butonuna basın; öğle sıcağına ve ulaşım sırasına göre planınız hazırlansın.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: FAVORITES */}
      {subTab === 'favorites' && (
        <div className="space-y-4">
          {favorites.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 border border-stone-200 text-center space-y-2">
              <Heart className="w-10 h-10 text-stone-300 mx-auto" />
              <h3 className="text-sm font-bold text-stone-900">Henüz Favori Mekan Eklenmedi</h3>
              <p className="text-xs text-stone-500 max-w-md mx-auto">
                Kafeler, Parklar, Oteller, AVM veya Yakın Çevre kartlarındaki kalp ikonuna dokunarak beğendiğiniz mekanları buraya ekleyebilirsiniz.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {favorites.map((fav) => {
                const fullLoc = LOCATIONS.find((l) => l.id === fav.locationId);
                return (
                  <div
                    key={fav.locationId}
                    className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                        {fav.zone} · {fav.category}
                      </span>
                      <h4 className="text-sm font-bold text-stone-900 mt-0.5 truncate">
                        {fav.placeName}
                      </h4>
                      {fullLoc && (
                        <p className="text-xs text-stone-500 mt-1 line-clamp-2">
                          {fullLoc.description}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5 shrink-0">
                      {fullLoc && onFocusLocationOnMap && (
                        <button
                          onClick={() => onFocusLocationOnMap(fullLoc)}
                          className="p-1.5 rounded-lg bg-stone-100 hover:bg-amber-100 text-stone-700"
                          title={t.viewOnMap}
                        >
                          <MapPin className="w-4 h-4" />
                        </button>
                      )}
                      {fullLoc && (
                        <button
                          onClick={() => void toggleFavorite(fullLoc)}
                          className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600"
                          title="Favoriden Çıkar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SAVED ITINERARIES */}
      {subTab === 'saved' && (
        <div className="space-y-4">
          {!user ? (
            <div className="bg-white rounded-2xl p-8 border border-stone-200 text-center space-y-3">
              <LogIn className="w-9 h-9 text-amber-700 mx-auto" />
              <h3 className="text-sm font-bold text-stone-900">
                Kayıtlı Planlarınızı Görmek İçin Giriş Yapın
              </h3>
              <p className="text-xs text-stone-500 max-w-md mx-auto">{t.guestModeNote}</p>
              <button
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-stone-900 text-amber-400 text-xs font-bold rounded-xl"
              >
                <LogIn className="w-4 h-4" />
                <span>{t.signInBtn}</span>
              </button>
            </div>
          ) : itineraries.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 border border-stone-200 text-center space-y-2">
              <BookmarkCheck className="w-10 h-10 text-stone-300 mx-auto" />
              <h3 className="text-sm font-bold text-stone-900">Henüz Kayıtlı Planınız Yok</h3>
              <p className="text-xs text-stone-500">
                Rota Oluşturucu’dan yeni bir plan oluşturup “Planı Buluta Kaydet” butonuna basın.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {itineraries.map((plan: TripItinerary) => (
                <div
                  key={plan.id}
                  className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase text-amber-800">
                        {plan.days} Gün · {plan.stops.length} Durak
                      </span>
                      <h4 className="text-base font-bold text-stone-900">{plan.title}</h4>
                    </div>
                    <button
                      onClick={() => void deleteItinerary(plan.id)}
                      className="p-1.5 text-stone-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                      title="Planı Sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {plan.stops.map((stop, idx) => (
                      <div
                        key={`${plan.id}-${idx}`}
                        className="flex items-center justify-between gap-2 p-2 rounded-xl bg-stone-50 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-amber-800 mr-1.5">
                            G{stop.day} · {stop.time}
                          </span>
                          <span className="font-semibold text-stone-800 truncate">{stop.title}</span>
                        </div>
                        {onFocusLocationOnMap && (
                          <button
                            onClick={() => focusStopById(stop.locationId)}
                            className="text-amber-800 hover:text-amber-950 font-semibold text-[11px] shrink-0"
                          >
                            Harita →
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
