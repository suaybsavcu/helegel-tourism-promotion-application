import React, { useEffect, useState } from 'react';
import {
  Wallet,
  CheckSquare,
  Square,
  Plus,
  RotateCcw,
  Trash2,
  Users,
  Calendar,
  BedDouble,
  Utensils,
  Car,
} from 'lucide-react';

interface ChecklistItem {
  id: string;
  label: string;
  category: 'Kart & Evrak' | 'Giyim & Mevsim' | 'Keşif & Teknoloji';
  checked: boolean;
}

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  { id: 'c1', label: 'MüzeKart (İçkale & Zerzevan Kalesi girişleri için)', category: 'Kart & Evrak', checked: false },
  { id: 'c2', label: 'Temassız banka/kredi kartı veya Diyarkart (Z2/Z3 ve otobüsler)', category: 'Kart & Evrak', checked: false },
  { id: 'c3', label: 'Dolmuş, han kahvesi ve çarşı pazarlıkları için bir miktar nakit TL', category: 'Kart & Evrak', checked: false },
  { id: 'c4', label: 'Sur bazalt taş sokaklarına uygun rahat tabanlı yürüyüş ayakkabısı', category: 'Giyim & Mevsim', checked: false },
  { id: 'c5', label: 'Güneş gözlüğü, şapka ve yüksek faktörlü güneş kremi', category: 'Giyim & Mevsim', checked: false },
  { id: 'c6', label: 'Cami ve türbe ziyaretleri için omuz/diz örten ince şal veya eşarp', category: 'Giyim & Mevsim', checked: false },
  { id: 'c7', label: 'Akşam nehir esintisi için ince hırka (bahar/sonbahar)', category: 'Giyim & Mevsim', checked: false },
  { id: 'c8', label: 'Powerbank (harita ve fotoğraf çekimi için tam gün şarj)', category: 'Keşif & Teknoloji', checked: false },
  { id: 'c9', label: 'Eğil, Birkleyn veya Zerzevan için 1.5L su matarası', category: 'Keşif & Teknoloji', checked: false },
];

const CHECKLIST_STORAGE_KEY = 'helegel_checklist_v1';
const FX_CACHE_KEY = 'helegel_fx_cache_v1';

export const BudgetChecklistGuide: React.FC = () => {
  // Budget estimator state
  const [people, setPeople] = useState<number>(2);
  const [days, setDays] = useState<number>(3);
  const [stayTier, setStayTier] = useState<'budget' | 'boutique' | 'luxury'>('boutique');
  const [foodTier, setFoodTier] = useState<'street' | 'standard' | 'gourmet'>('standard');
  const [transitTier, setTransitTier] = useState<'public' | 'taxi' | 'car_regional'>('public');

  // FX rates from WeatherWidget cache or default
  const [rates, setRates] = useState<{ usdTry: number; eurTry: number }>({
    usdTry: 34.5,
    eurTry: 37.2,
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(FX_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { data?: { usdTry?: number; eurTry?: number } };
        if (parsed.data?.usdTry && parsed.data?.eurTry) {
          setRates({ usdTry: parsed.data.usdTry, eurTry: parsed.data.eurTry });
        }
      }
    } catch {
      // keep defaults
    }
  }, []);

  // Checklist state
  const [items, setItems] = useState<ChecklistItem[]>(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChecklistItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return DEFAULT_CHECKLIST;
  });
  const [newItemText, setNewItemText] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage error
    }
  }, [items]);

  // Budget calculation in TRY (realistic 2026 Diyarbakır averages)
  const roomsNeeded = Math.ceil(people / 2);
  const nights = Math.max(days - 1, 1);

  const roomNightRate =
    stayTier === 'budget' ? 1400 : stayTier === 'boutique' ? 3200 : 6200;
  const stayCost = roomsNeeded * nights * roomNightRate;

  const foodPersonDay =
    foodTier === 'street' ? 550 : foodTier === 'standard' ? 1100 : 1950;
  const foodCost = people * days * foodPersonDay;

  const transitCost =
    transitTier === 'public'
      ? people * days * 120
      : transitTier === 'taxi'
        ? days * 750
        : days * 2300; // rental car + fuel for Zerzevan/Eğil/Malabadi

  const museumSouvenirCost = people * (days * 250 + 600);
  const totalTry = stayCost + foodCost + transitCost + museumSouvenirCost;
  const perPersonTry = Math.round(totalTry / people);
  const totalUsd = Math.round(totalTry / rates.usdTry);
  const totalEur = Math.round(totalTry / rates.eurTry);

  const toggleItem = (id: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, checked: !it.checked } : it)));
  };

  const addCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newItemText.trim();
    if (!trimmed) return;
    setItems((prev) => [
      {
        id: `custom-${Date.now()}`,
        label: trimmed.slice(0, 100),
        category: 'Keşif & Teknoloji',
        checked: false,
      },
      ...prev,
    ]);
    setNewItemText('');
  };

  const removeCustomItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const resetChecklist = () => {
    setItems(DEFAULT_CHECKLIST);
  };

  const checkedCount = items.filter((i) => i.checked).length;
  const progressPct = items.length > 0 ? Math.round((checkedCount / items.length) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800">
          <Wallet className="w-4 h-4" />
          <span>Seyahat Bütçesi & Hazırlık</span>
        </div>
        <h2 className="mt-1 text-2xl lg:text-3xl font-serif-title font-bold text-stone-900">
          Diyarbakır Gezi Maliyeti Hesaplayıcı & Bavul Listesi
        </h2>
        <p className="mt-2 text-sm text-stone-600 max-w-3xl leading-relaxed">
          Kişi sayısı, konaklama seviyesi, yemek tercihleri ve yakın çevre ulaşımına göre tahmini Diyarbakır bütçenizi TL / USD / EUR cinsinden hesaplayın; bavul hazırlık listenizi işaretleyin.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Budget Calculator */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-stone-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-stone-100">
            <h3 className="text-lg font-serif-title font-bold text-stone-900">
              Tahmini Bütçe Hesaplayıcı
            </h3>
            <span className="text-xs font-semibold text-stone-500 tabular-nums">
              {people} Kişi · {days} Gün / {nights} Gece
            </span>
          </div>

          {/* People & Days Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-stone-800">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-amber-700" />
                  Kişi Sayısı
                </span>
                <span className="text-amber-800 tabular-nums">{people} Kişi</span>
              </div>
              <input
                type="range"
                min={1}
                max={6}
                value={people}
                onChange={(e) => setPeople(Number(e.target.value))}
                className="w-full accent-amber-600"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-stone-800">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-amber-700" />
                  Gezi Süresi
                </span>
                <span className="text-amber-800 tabular-nums">{days} Gün</span>
              </div>
              <input
                type="range"
                min={1}
                max={7}
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="w-full accent-amber-600"
              />
            </div>
          </div>

          {/* Tiers */}
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-stone-800 flex items-center gap-1.5 mb-2">
                <BedDouble className="w-4 h-4 text-amber-700" />
                <span>Konaklama Seçimi ({roomsNeeded} oda × {nights} gece)</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'budget', label: 'Ekonomik', sub: '~1.400₺/gece' },
                  { id: 'boutique', label: 'Sur Konağı / 4★', sub: '~3.200₺/gece' },
                  { id: 'luxury', label: '5 Yıldız Lüks', sub: '~6.200₺/gece' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStayTier(opt.id as 'budget' | 'boutique' | 'luxury')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      stayTier === opt.id
                        ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                        : 'bg-stone-50 text-stone-800 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.label}</div>
                    <div
                      className={`text-[10px] mt-0.5 tabular-nums ${
                        stayTier === opt.id ? 'text-amber-300' : 'text-stone-500'
                      }`}
                    >
                      {opt.sub}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-800 flex items-center gap-1.5 mb-2">
                <Utensils className="w-4 h-4 text-amber-700" />
                <span>Yeme-İçme & Kafe Bütçesi</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'street', label: 'Esnaf & Sokak', sub: '~550₺/gün' },
                  { id: 'standard', label: 'Klasik Ocakbaşı', sub: '~1.100₺/gün' },
                  { id: 'gourmet', label: 'Gurme & Hanlar', sub: '~1.950₺/gün' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFoodTier(opt.id as 'street' | 'standard' | 'gourmet')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      foodTier === opt.id
                        ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                        : 'bg-stone-50 text-stone-800 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.label}</div>
                    <div
                      className={`text-[10px] mt-0.5 tabular-nums ${
                        foodTier === opt.id ? 'text-amber-300' : 'text-stone-500'
                      }`}
                    >
                      {opt.sub}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-800 flex items-center gap-1.5 mb-2">
                <Car className="w-4 h-4 text-amber-700" />
                <span>Ulaşım & Yakın Çevre Gezileri</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'public', label: 'Otobüs / Yürüyüş', sub: 'Diyarkart' },
                  { id: 'taxi', label: 'Şehir İçi Taksi', sub: '~750₺/gün' },
                  { id: 'car_regional', label: 'Araç + Bölge Turu', sub: 'Zerzevan/Eğil' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTransitTier(opt.id as 'public' | 'taxi' | 'car_regional')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      transitTier === opt.id
                        ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                        : 'bg-stone-50 text-stone-800 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.label}</div>
                    <div
                      className={`text-[10px] mt-0.5 tabular-nums ${
                        transitTier === opt.id ? 'text-amber-300' : 'text-stone-500'
                      }`}
                    >
                      {opt.sub}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Summary Card */}
          <div className="bg-stone-900 text-white rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                  Tahmini Toplam Bütçe
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold tabular-nums mt-0.5">
                  {totalTry.toLocaleString('tr-TR')} ₺
                </div>
                <div className="text-xs text-stone-400 mt-1 tabular-nums">
                  Kişi Başı Ortalama: <strong className="text-white">{perPersonTry.toLocaleString('tr-TR')} ₺</strong>
                </div>
              </div>

              <div className="text-right text-xs text-stone-300 space-y-0.5 tabular-nums">
                <div>≈ ${totalUsd.toLocaleString('en-US')} USD</div>
                <div>≈ €{totalEur.toLocaleString('en-US')} EUR</div>
              </div>
            </div>

            <div className="pt-3 border-t border-stone-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
              <div>
                <div className="text-stone-400">Konaklama</div>
                <div className="font-bold text-white">{stayCost.toLocaleString('tr-TR')} ₺</div>
              </div>
              <div>
                <div className="text-stone-400">Yeme & Kafe</div>
                <div className="font-bold text-white">{foodCost.toLocaleString('tr-TR')} ₺</div>
              </div>
              <div>
                <div className="text-stone-400">Ulaşım</div>
                <div className="font-bold text-white">{transitCost.toLocaleString('tr-TR')} ₺</div>
              </div>
              <div>
                <div className="text-stone-400">Müze & Çarşı</div>
                <div className="font-bold text-white">{museumSouvenirCost.toLocaleString('tr-TR')} ₺</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Interactive Packing & Prep Checklist */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-serif-title font-bold text-stone-900">
                Hazırlık & Bavul Listesi
              </h3>
              <p className="text-xs text-stone-500">
                {checkedCount} / {items.length} tamamlandı ({progressPct}%)
              </p>
            </div>
            <button
              type="button"
              onClick={resetChecklist}
              className="p-2 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-xl transition-colors"
              title="Listeyi Sıfırla"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Add Custom Item */}
          <form onSubmit={addCustomItem} className="flex items-center gap-2">
            <input
              type="text"
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              placeholder="Listeye özel bir eşya veya not ekle..."
              className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
            <button
              type="submit"
              className="p-2 bg-stone-900 hover:bg-stone-800 text-amber-400 rounded-xl transition-colors shrink-0"
              aria-label="Ekle"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          {/* Items */}
          <div className="space-y-2 max-h-[430px] overflow-y-auto pr-1">
            {items.map((item) => (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-2 p-3 rounded-xl border transition-colors ${
                  item.checked
                    ? 'bg-emerald-50/70 border-emerald-200 text-stone-500'
                    : 'bg-stone-50/70 border-stone-200/80 text-stone-900 hover:bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  className="flex items-start gap-2.5 text-left flex-1 min-w-0"
                >
                  {item.checked ? (
                    <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div
                      className={`text-xs font-semibold leading-snug ${
                        item.checked ? 'line-through text-stone-400' : 'text-stone-900'
                      }`}
                    >
                      {item.label}
                    </div>
                    <div className="text-[10px] text-stone-400 mt-0.5">{item.category}</div>
                  </div>
                </button>

                {item.id.startsWith('custom-') && (
                  <button
                    type="button"
                    onClick={() => removeCustomItem(item.id)}
                    className="p-1 text-stone-400 hover:text-red-600 shrink-0"
                    aria-label="Sil"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
