import React, { useState } from 'react';
import { REGIONAL_ROUTES } from '../data/regional';
import { LOCATIONS } from '../data/places';
import { LocationItem } from '../types';
import { PlaceCardMedia, PlacePlanButton } from './PlaceCardMedia';
import { useLanguage } from '../contexts/LanguageContext';
import {
  Compass,
  Car,
  Clock,
  Ticket,
  MapPin,
  ExternalLink,
  Navigation,
} from 'lucide-react';

interface RegionalRoutesGuideProps {
  onFocusLocationOnMap?: (loc: LocationItem) => void;
}

export const RegionalRoutesGuide: React.FC<RegionalRoutesGuideProps> = ({
  onFocusLocationOnMap,
}) => {
  const { t } = useLanguage();
  const [distanceFilter, setDistanceFilter] = useState<'all' | 'near' | 'far'>('all');

  const filteredRoutes = REGIONAL_ROUTES.filter((r) => {
    if (distanceFilter === 'near') return r.distanceKm <= 60;
    if (distanceFilter === 'far') return r.distanceKm > 60;
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800">
          <Compass className="w-4 h-4" />
          <span>Diyarbakır Çevresi · Günübirlik Rotalar</span>
        </div>
        <h2 className="mt-1 text-2xl lg:text-3xl font-serif-title font-bold text-stone-900">
          Zerzevan, Eğil, Malabadi, Çermik & Hasankeyf Rotaları
        </h2>
        <p className="mt-2 text-sm text-stone-600 max-w-3xl leading-relaxed">
          Diyarbakır merkezden 40 dakika ile 1.5 saat arasındaki en etkileyici arkeoloji, inanç, termal şifa ve doğa rotaları. Tüm duraklar canlı harita ve akıllı planlayıcı ile entegredir.
        </p>
      </div>

      {/* Quick Distance Filter Strip */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: `Tüm Rotalar (${REGIONAL_ROUTES.length})` },
            { id: 'near', label: 'Yakın Mesafe (≤ 50 km / 45 dk)' },
            { id: 'far', label: 'Tam Gün Keşif (80 - 115 km)' },
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => setDistanceFilter(btn.id as 'all' | 'near' | 'far')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                distanceFilter === btn.id
                  ? 'bg-stone-900 text-amber-400 shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="text-xs text-stone-500 flex items-center gap-1.5">
          <Car className="w-4 h-4 text-amber-700" />
          <span>Sabah erken çıkış (08:00-09:00) serinlik ve fotoğraf için önerilir</span>
        </div>
      </div>

      {/* Regional Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredRoutes.map((route) => {
          const loc = LOCATIONS.find((l) => l.id === route.locationId) || {
            id: route.locationId,
            name: route.title,
            category: 'regional' as const,
            zone: 'Çınar' as const,
            lat: route.lat,
            lng: route.lng,
            description: route.description,
            address: route.district,
            features: route.highlights,
            rating: route.rating,
          };

          return (
            <div
              key={route.id}
              className="group bg-white rounded-2xl border border-stone-200 shadow-xs hover:border-amber-600/60 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
            >
              <div>
                <PlaceCardMedia place={loc} subtitle={`${route.distanceKm} km`} />

                <div className="p-5 space-y-3">
                  {/* Distance & Duration strip */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-amber-900 bg-amber-50/80 px-3 py-2 rounded-xl border border-amber-200/70">
                    <span className="inline-flex items-center gap-1">
                      <Navigation className="w-3.5 h-3.5 text-amber-700" />
                      {route.distanceKm} km
                    </span>
                    <span className="text-amber-300">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-700" />
                      {route.driveDuration}
                    </span>
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed">{route.description}</p>

                  {/* Highlights */}
                  <div className="flex flex-wrap gap-1.5">
                    {route.highlights.map((h) => (
                      <span
                        key={h}
                        className="text-[10px] px-2 py-0.5 rounded bg-stone-100 text-stone-700 font-medium"
                      >
                        {h}
                      </span>
                    ))}
                  </div>

                  {/* Practical logistics */}
                  <div className="space-y-1.5 pt-2 border-t border-stone-100 text-[11px] text-stone-600">
                    <div className="flex items-start gap-1.5">
                      <Car className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" />
                      <span>{route.transportTip}</span>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <Ticket className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-stone-800">{route.entryInfo}</strong> · {route.bestHours}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="px-5 py-3.5 bg-stone-50/70 border-t border-stone-100 flex items-center justify-between gap-2">
                <PlacePlanButton place={loc} />

                <div className="flex items-center gap-1.5">
                  {onFocusLocationOnMap && (
                    <button
                      onClick={() => onFocusLocationOnMap(loc)}
                      className="p-1.5 text-stone-600 hover:text-amber-800 hover:bg-white rounded-lg border border-transparent hover:border-stone-200 transition-colors"
                      title={t.viewOnMap}
                    >
                      <MapPin className="w-4 h-4" />
                    </button>
                  )}
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${route.lat},${route.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-amber-400 rounded-lg font-semibold text-[11px] transition-colors"
                  >
                    <span>{t.directions}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
