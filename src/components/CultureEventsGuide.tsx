import React, { useState } from 'react';
import {
  MUSEUM_VENUES,
  CITY_FESTIVALS,
  PHOTO_SPOTS,
  SEASON_GUIDES,
} from '../data/culture';
import { LOCATIONS } from '../data/places';
import { LocationItem } from '../types';
import { PlacePlanButton } from './PlaceCardMedia';
import {
  Landmark,
  Calendar,
  Camera,
  Clock,
  Ticket,
  MapPin,
  Sun,
  Music,
  ExternalLink,
} from 'lucide-react';

interface CultureEventsGuideProps {
  onFocusLocationOnMap?: (loc: LocationItem) => void;
}

export const CultureEventsGuide: React.FC<CultureEventsGuideProps> = ({
  onFocusLocationOnMap,
}) => {
  const [venueFilter, setVenueFilter] = useState<'all' | 'free' | 'musekart' | 'live'>('all');

  const filteredVenues = MUSEUM_VENUES.filter((v) => {
    if (venueFilter === 'free') return v.entryFee.toLowerCase().includes('ücretsiz');
    if (venueFilter === 'musekart') return v.museCardValid;
    if (venueFilter === 'live') return v.type === 'live' || v.type === 'culture';
    return true;
  });

  const handleFocusById = (locationId?: string) => {
    if (!locationId || !onFocusLocationOnMap) return;
    const loc = LOCATIONS.find((l) => l.id === locationId);
    if (loc) onFocusLocationOnMap(loc);
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800">
          <Landmark className="w-4 h-4" />
          <span>Müzeler, Kültür Takvimi & Fotoğraf Noktaları</span>
        </div>
        <h2 className="mt-1 text-2xl lg:text-3xl font-serif-title font-bold text-stone-900">
          Diyarbakır Müzeleri, Festivaller & Altın Saat Rehberi
        </h2>
        <p className="mt-2 text-sm text-stone-600 max-w-3xl leading-relaxed">
          İçkale Arkeoloji Müzesi ve Cahit Sıtkı Tarancı Evi ziyaret saatlerinden Dengbêj Evi canlı dinletilerine, Ekim Kültür Yolu festivalinden gün batımı fotoğraf noktalarına kadar eksiksiz kültür rehberi.
        </p>
      </div>

      {/* Section 1: Museums & Cultural Houses */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-lg font-serif-title font-bold text-stone-900">
            Müzeler, Tarihi Konaklar & Ziyaret Saatleri
          </h3>

          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl border border-stone-200 overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: `Tümü (${MUSEUM_VENUES.length})` },
              { id: 'free', label: 'Ücretsiz Giriş' },
              { id: 'musekart', label: 'MüzeKart Geçerli' },
              { id: 'live', label: 'Dengbêj & Edebiyat' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setVenueFilter(tab.id as 'all' | 'free' | 'musekart' | 'live')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  venueFilter === tab.id
                    ? 'bg-stone-900 text-amber-400 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVenues.map((venue) => {
            const loc = venue.locationId
              ? LOCATIONS.find((l) => l.id === venue.locationId)
              : undefined;

            return (
              <div
                key={venue.id}
                className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs hover:border-amber-600/50 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                    <span className="font-bold text-amber-800">{venue.zone}</span>
                    <span className="text-[11px] font-medium text-stone-500">{venue.closedDay}</span>
                  </div>

                  <h4 className="text-base font-bold text-stone-900 leading-snug">{venue.name}</h4>
                  <p className="text-xs text-stone-600 leading-relaxed">{venue.description}</p>

                  <div className="pt-2 space-y-1.5 text-xs text-stone-700 border-t border-stone-100">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span className="font-semibold">{venue.hours}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Ticket className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>{venue.entryFee}</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-amber-950 bg-amber-50/80 p-2.5 rounded-xl border border-amber-200/70">
                    {venue.highlight}
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                  {loc ? <PlacePlanButton place={loc} /> : <span />}

                  <div className="flex items-center gap-1.5">
                    {loc && onFocusLocationOnMap && (
                      <button
                        onClick={() => handleFocusById(venue.locationId)}
                        className="p-1.5 text-stone-600 hover:text-amber-800 hover:bg-stone-100 rounded-lg"
                        title="Haritada Gör"
                      >
                        <MapPin className="w-4 h-4" />
                      </button>
                    )}
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue.name + ' Diyarbakır')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-amber-400 rounded-lg text-[11px] font-bold"
                    >
                      <span>Yol Tarifi</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Golden Hour Photo Spots */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-amber-700" />
          <h3 className="text-lg font-serif-title font-bold text-stone-900">
            Altın Saat Fotoğraf & Manzara Noktaları
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PHOTO_SPOTS.map((spot) => (
            <div
              key={spot.id}
              className="bg-stone-900 text-stone-100 rounded-2xl p-5 border border-stone-800 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-amber-400 font-semibold">
                  <span>{spot.zone}</span>
                  <span>{spot.bestTime}</span>
                </div>
                <h4 className="mt-1.5 text-base font-bold text-white">{spot.title}</h4>
                <p className="mt-2 text-xs text-stone-300 leading-relaxed">{spot.angleTip}</p>
              </div>
              {onFocusLocationOnMap && (
                <button
                  onClick={() => handleFocusById(spot.locationId)}
                  className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-300 text-xs font-bold border border-stone-700 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Noktayı Haritada Gör</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Annual Festivals & 4-Season Guide */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center gap-2">
            <Music className="w-5 h-5 text-amber-700" />
            <h3 className="text-lg font-serif-title font-bold text-stone-900">
              Yıllık Festivaller & Kültür Takvimi
            </h3>
          </div>

          <div className="space-y-3">
            {CITY_FESTIVALS.map((fest) => (
              <div
                key={fest.id}
                className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-amber-800 inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {fest.month} · {fest.season}
                  </span>
                  <span className="text-stone-500 font-medium">{fest.location}</span>
                </div>
                <h4 className="text-sm font-bold text-stone-900">{fest.name}</h4>
                <p className="text-xs text-stone-600 leading-relaxed">{fest.description}</p>
                <p className="text-[11px] font-medium text-amber-900 pt-1">{fest.highlight}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center gap-2">
            <Sun className="w-5 h-5 text-amber-700" />
            <h3 className="text-lg font-serif-title font-bold text-stone-900">
              4 Mevsim Ziyaret Rehberi
            </h3>
          </div>

          <div className="space-y-3">
            {SEASON_GUIDES.map((s) => (
              <div
                key={s.season}
                className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-stone-900 text-sm">
                    {s.season} ({s.months})
                  </span>
                  <span className="font-bold text-amber-800 tabular-nums">{s.tempRange}</span>
                </div>
                <div className="text-[11px] font-semibold text-stone-500 mt-0.5">{s.vibe}</div>
                <p className="mt-1.5 text-xs text-stone-600 leading-relaxed">{s.advice}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
