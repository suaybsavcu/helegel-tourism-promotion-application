import React, { useEffect, useState } from 'react';
import {
  Sun,
  CloudSun,
  Cloud,
  CloudRain,
  CloudSnow,
  Wind,
  Droplets,
  Compass,
  ChevronDown,
  Coins,
  ArrowRightLeft,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageCode } from '../types';

interface WeatherState {
  temp: number;
  wind: number;
  humidity: number;
  code: number;
  isLive: boolean;
}

interface FxState {
  usdTry: number;
  eurTry: number;
  gbpTry: number;
  isLive: boolean;
}

const WEATHER_CACHE_KEY = 'helegel_weather_cache_v1';
const FX_CACHE_KEY = 'helegel_fx_cache_v1';
const CACHE_TTL_MS = 15 * 60 * 1000;

function describeWeather(code: number, lang: LanguageCode): string {
  if (code === 0) {
    return lang === 'en' ? 'Clear & Sunny' : lang === 'ku' ? 'Sayî & Tavî' : 'Açık & Güneşli';
  }
  if (code <= 3) {
    return lang === 'en' ? 'Partly Cloudy' : lang === 'ku' ? 'Kêm Ewr' : 'Parçalı Bulutlu';
  }
  if (code <= 48) {
    return lang === 'en' ? 'Misty / Foggy' : lang === 'ku' ? 'Mijawî' : 'Sisli / Puslu';
  }
  if (code <= 67 || (code >= 80 && code <= 82)) {
    return lang === 'en' ? 'Rainy' : lang === 'ku' ? 'Baranî' : 'Yağmurlu';
  }
  if (code <= 77) {
    return lang === 'en' ? 'Snowy' : lang === 'ku' ? 'Berfî' : 'Karlı';
  }
  return lang === 'en' ? 'Stormy' : lang === 'ku' ? 'Bager' : 'Sağanak / Fırtınalı';
}

function WeatherIcon({ code }: { code: number }) {
  if (code === 0) return <Sun className="w-5 h-5" />;
  if (code <= 3) return <CloudSun className="w-5 h-5" />;
  if (code <= 48) return <Cloud className="w-5 h-5" />;
  if (code <= 67 || (code >= 80 && code <= 82)) return <CloudRain className="w-5 h-5" />;
  if (code <= 77) return <CloudSnow className="w-5 h-5" />;
  return <CloudRain className="w-5 h-5" />;
}

export const WeatherWidget: React.FC = () => {
  const { lang, t } = useLanguage();
  const [activePanel, setActivePanel] = useState<'none' | 'tip' | 'fx'>('none');

  const [weather, setWeather] = useState<WeatherState>({
    temp: 24,
    wind: 11,
    humidity: 34,
    code: 0,
    isLive: false,
  });

  const [fx, setFx] = useState<FxState>({
    usdTry: 34.5,
    eurTry: 37.2,
    gbpTry: 43.8,
    isLive: false,
  });

  const [fxAmount, setFxAmount] = useState<string>('100');
  const [fxCurrency, setFxCurrency] = useState<'USD' | 'EUR' | 'GBP'>('EUR');

  useEffect(() => {
    let cancelled = false;

    async function loadWeather() {
      try {
        const cachedRaw = localStorage.getItem(WEATHER_CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw) as { ts: number; data: WeatherState };
          if (Date.now() - cached.ts < CACHE_TTL_MS) {
            if (!cancelled) setWeather(cached.data);
            return;
          }
        }

        const res = await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=37.9144&longitude=40.2306&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=Europe%2FIstanbul'
        );
        if (!res.ok) return;
        const json = (await res.json()) as {
          current?: {
            temperature_2m?: number;
            relative_humidity_2m?: number;
            wind_speed_10m?: number;
            weather_code?: number;
          };
        };
        if (json.current && typeof json.current.temperature_2m === 'number') {
          const live: WeatherState = {
            temp: Math.round(json.current.temperature_2m),
            humidity: Math.round(json.current.relative_humidity_2m ?? 35),
            wind: Math.round(json.current.wind_speed_10m ?? 10),
            code: Number(json.current.weather_code ?? 0),
            isLive: true,
          };
          if (!cancelled) setWeather(live);
          localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: live }));
        }
      } catch {
        // Keep graceful cached/fallback state
      }
    }

    async function loadFx() {
      try {
        const cachedRaw = localStorage.getItem(FX_CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw) as { ts: number; data: FxState };
          if (Date.now() - cached.ts < CACHE_TTL_MS) {
            if (!cancelled) setFx(cached.data);
            return;
          }
        }

        const res = await fetch('https://open.er-api.com/v6/latest/USD');
        if (!res.ok) return;
        const json = (await res.json()) as {
          rates?: Record<string, number>;
        };
        const rates = json.rates;
        if (rates && rates.TRY && rates.EUR && rates.GBP) {
          const liveFx: FxState = {
            usdTry: Number(rates.TRY.toFixed(2)),
            eurTry: Number((rates.TRY / rates.EUR).toFixed(2)),
            gbpTry: Number((rates.TRY / rates.GBP).toFixed(2)),
            isLive: true,
          };
          if (!cancelled) setFx(liveFx);
          localStorage.setItem(FX_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: liveFx }));
        }
      } catch {
        // Keep graceful fallback rates
      }
    }

    void loadWeather();
    void loadFx();

    return () => {
      cancelled = true;
    };
  }, []);

  const numericAmount = Math.max(Number(fxAmount) || 0, 0);
  const selectedRate =
    fxCurrency === 'USD' ? fx.usdTry : fxCurrency === 'EUR' ? fx.eurTry : fx.gbpTry;
  const convertedTry = (numericAmount * selectedRate).toLocaleString('tr-TR', {
    maximumFractionDigits: 0,
  });

  const dynamicTip =
    weather.temp >= 31
      ? lang === 'en'
        ? 'High heat today: visit Sur ruins before 10:30, take shelter in stone hans or air-conditioned Forum/Ceylan malls at noon, and enjoy Hevsel/Ten-Arched Bridge after 17:30.'
        : lang === 'ku'
          ? 'Îro germahî bilind e: berî 10:30 li Sûrê bigerin, nîvro herin xanên kevir an AVM-yan, piştî 17:30 herin Pira Dehderî.'
          : 'Bugün sıcaklık yüksek: Sur açık alanlarını 10:30 öncesi gezin; öğlen Hasan Paşa Hanı veya klimalı AVM’lerde serinleyip 17:30 sonrası On Gözlü Köprü’ye geçin.'
      : weather.temp <= 10
        ? lang === 'en'
          ? 'Cool weather today: great for brisk Sur wall walks at midday and warming up with menengiç coffee inside Sülüklü Han or Cemil Paşa Mansion.'
          : lang === 'ku'
            ? 'Hewa îro hênik e: ji bo meşa li ser sûran û vexwarina qehweya menengîçê li Sülüklü Hanê pir xweş e.'
            : 'Hava bugün serin: Öğle güneşinde Sur yürüyüşü yapmak ve ardından Sülüklü Han veya Dağkapı’da sıcak menengiç kahvesi içmek için harika bir gün.'
        : t.routeTipBody;

  return (
    <div className="bg-white rounded-2xl px-4 py-3 border border-stone-200/90 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Live Weather & FX Strip */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-800 shrink-0">
              <WeatherIcon code={weather.code} />
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <span className="text-base font-extrabold text-stone-900 tabular-nums">
                {weather.temp}°C
              </span>
              <span className="font-semibold text-stone-800">
                {describeWeather(weather.code, lang)}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-stone-100 text-[10px] font-bold text-stone-600">
                {weather.isLive ? t.weatherLive : t.weatherFallback}
              </span>
              <span className="hidden md:inline-flex items-center gap-1 text-stone-400 ml-1">
                <Wind className="w-3.5 h-3.5" /> {weather.wind} km/s
              </span>
              <span className="hidden md:inline-flex items-center gap-1 text-stone-400">
                <Droplets className="w-3.5 h-3.5" /> %{weather.humidity}
              </span>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-stone-200 text-xs tabular-nums">
            <span className="text-stone-500 font-semibold">1$</span>
            <span className="font-bold text-stone-900">{fx.usdTry.toFixed(2)}₺</span>
            <span className="text-stone-300">·</span>
            <span className="text-stone-500 font-semibold">1€</span>
            <span className="font-bold text-stone-900">{fx.eurTry.toFixed(2)}₺</span>
            <span className="text-stone-300 hidden lg:inline">·</span>
            <span className="text-stone-500 font-semibold hidden lg:inline">1£</span>
            <span className="font-bold text-stone-900 hidden lg:inline">{fx.gbpTry.toFixed(2)}₺</span>
          </div>
        </div>

        {/* Right: Converter + Route Tip toggles */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActivePanel((p) => (p === 'fx' ? 'none' : 'fx'))}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
              activePanel === 'fx'
                ? 'bg-stone-900 text-amber-400 border-stone-900'
                : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-800'
            }`}
          >
            <Coins className="w-3.5 h-3.5" />
            <span>{t.fxConverter}</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePanel((p) => (p === 'tip' ? 'none' : 'tip'))}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200/80 text-xs font-semibold text-amber-900 transition-colors"
          >
            <Compass className="w-3.5 h-3.5 text-amber-700 shrink-0" />
            <span className="hidden sm:inline">{t.routeTipBtn}</span>
            <span className="sm:hidden">Rota</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                activePanel === 'tip' ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Expandable Route Tip */}
      {activePanel === 'tip' && (
        <div className="mt-3 pt-2.5 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-stone-600">
          <p className="leading-relaxed text-amber-950">
            <strong className="font-bold">{t.routeTipTitle}</strong> {dynamicTip}
          </p>
          <div className="flex md:hidden items-center gap-3 text-[11px] text-stone-500 shrink-0">
            <span className="flex items-center gap-1">
              <Wind className="w-3 h-3" /> {weather.wind} km/s
            </span>
            <span className="flex items-center gap-1">
              <Droplets className="w-3 h-3" /> %{weather.humidity}
            </span>
          </div>
        </div>
      )}

      {/* Expandable Currency Converter */}
      {activePanel === 'fx' && (
        <div className="mt-3 pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-stone-700">{t.fxTitle}:</span>
            <input
              type="number"
              min="0"
              value={fxAmount}
              onChange={(e) => setFxAmount(e.target.value)}
              className="w-24 bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1.5 font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
            <div className="flex items-center gap-1 bg-stone-100 p-0.5 rounded-lg">
              {(['USD', 'EUR', 'GBP'] as const).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setFxCurrency(cur)}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors ${
                    fxCurrency === cur ? 'bg-stone-900 text-amber-400' : 'text-stone-600'
                  }`}
                >
                  {cur}
                </button>
              ))}
            </div>
            <ArrowRightLeft className="w-3.5 h-3.5 text-stone-400" />
            <span className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-950 font-extrabold tabular-nums">
              {convertedTry} ₺
            </span>
          </div>

          <div className="text-[11px] text-stone-500 tabular-nums">
            1 USD = {fx.usdTry.toFixed(2)}₺ · 1 EUR = {fx.eurTry.toFixed(2)}₺ · 1 GBP ={' '}
            {fx.gbpTry.toFixed(2)}₺ ({fx.isLive ? t.weatherLive : t.weatherFallback})
          </div>
        </div>
      )}
    </div>
  );
};
