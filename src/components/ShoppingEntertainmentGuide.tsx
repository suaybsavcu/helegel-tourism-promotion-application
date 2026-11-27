import React, { useState } from 'react';
import { LOCATIONS } from '../data/places';
import { LocationItem } from '../types';
import { PlaceCardMedia, PlacePlanButton } from './PlaceCardMedia';
import { ShoppingBag, MapPin, ExternalLink, Clock, Search } from 'lucide-react';

interface ShoppingEntertainmentGuideProps {
  onFocusLocationOnMap?: (loc: LocationItem) => void;
}

export const ShoppingEntertainmentGuide: React.FC<ShoppingEntertainmentGuideProps> = ({
  onFocusLocationOnMap,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'avm' | 'eglence' | 'carsi'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const allPlaces = LOCATIONS.filter((l) => l.category === 'shopping');

  const filteredPlaces = allPlaces.filter((place) => {
    const sub = (place.subcategory || '').toLowerCase();
    if (filterType === 'avm' && !sub.includes('avm') && !sub.includes('alışveriş merkezi')) {
      return false;
    }
    if (
      filterType === 'eglence' &&
      !sub.includes('lunapark') &&
      !sub.includes('eğlence') &&
      !sub.includes('bowling') &&
      !sub.includes('yaşam')
    ) {
      return false;
    }
    if (
      filterType === 'carsi' &&
      !sub.includes('el sanatları') &&
      !sub.includes('yöresel') &&
      !sub.includes('cadde')
    ) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = place.name.toLowerCase().includes(q);
      const matchDesc = place.description.toLowerCase().includes(q);
      const matchFeat = place.features.some((f) => f.toLowerCase().includes(q));
      if (!matchName && !matchDesc && !matchFeat) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-pink-800">
          <span>Eğlence, AVM & Alışveriş Rehberi</span>
          <span aria-hidden="true">·</span>
          <span>Lunapark, Sinema, AVM ve Tarihi Çarşılar</span>
        </div>
        <h2 className="mt-1 text-2xl lg:text-3xl font-serif-title font-bold text-stone-900">
          Diyarbakır AVM’ler, Lunapark, Eğlence & Alışveriş Yerleri
        </h2>
        <p className="mt-2 text-sm text-stone-600 max-w-3xl leading-relaxed">
          Forum Diyarbakır, Ceylan Karavil, Winstown ve Ninova AVM’lerden Park 75 Lunapark, bowling/VR salonlarına, Ofis Sanat Sokağı ve hediyelik bakır/peynir alabileceğiniz tarihi Sur çarşılarına kadar tüm adresler.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                filterType === 'all'
                  ? 'bg-pink-700 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              Tümü ({allPlaces.length})
            </button>
            <button
              onClick={() => setFilterType('avm')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                filterType === 'avm'
                  ? 'bg-pink-700 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              AVM’ler
            </button>
            <button
              onClick={() => setFilterType('eglence')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                filterType === 'eglence'
                  ? 'bg-pink-700 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              Lunapark & Eğlence
            </button>
            <button
              onClick={() => setFilterType('carsi')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                filterType === 'carsi'
                  ? 'bg-pink-700 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              Tarihi Çarşı & Hediyelik
            </button>
          </div>

          <div className="relative sm:w-64">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Forum, lunapark, bowling, bakır..."
              className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-pink-600/40"
            />
          </div>
        </div>
      </div>

      {/* Places Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPlaces.map((place) => (
          <div
            key={place.id}
            className="group bg-white rounded-2xl border border-stone-200 shadow-xs hover:border-pink-500/50 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
          >
            <div>
              <PlaceCardMedia place={place} subtitle={place.subcategory} />

              <div className="p-5">
                <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                  {place.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {place.features.slice(0, 3).map((feat) => (
                    <span
                      key={feat}
                      className="text-[10px] px-2 py-0.5 rounded bg-pink-50 text-pink-900 font-medium border border-pink-100"
                    >
                      {feat}
                    </span>
                  ))}
                </div>

                {place.hours && (
                  <div className="mt-3 flex items-center gap-1 text-[11px] text-stone-500">
                    <Clock className="w-3.5 h-3.5 text-stone-400" />
                    <span>{place.hours}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="px-5 py-3 bg-stone-50/70 border-t border-stone-100 flex items-center justify-between gap-2 text-xs text-stone-500">
              <PlacePlanButton place={place} />

              <div className="flex items-center gap-1.5 shrink-0">
                {onFocusLocationOnMap && (
                  <button
                    onClick={() => onFocusLocationOnMap(place)}
                    className="p-1.5 text-stone-600 hover:text-pink-700 hover:bg-white rounded-lg"
                    title="Haritada Göster"
                  >
                    <MapPin className="w-4 h-4" />
                  </button>
                )}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name + ' Diyarbakır')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-pink-700 hover:bg-pink-800 text-white rounded-lg font-semibold text-[11px] transition-colors"
                >
                  <span>Yol Tarifi</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredPlaces.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-stone-200 p-8">
          <ShoppingBag className="w-10 h-10 text-stone-300 mx-auto mb-2" />
          <h4 className="text-sm font-bold text-stone-800">Aramanıza uygun mekan bulunamadı</h4>
          <button
            onClick={() => {
              setFilterType('all');
              setSearchQuery('');
            }}
            className="mt-3 px-3.5 py-1.5 text-xs font-semibold bg-stone-900 text-white rounded-lg"
          >
            Filtreleri Sıfırla
          </button>
        </div>
      )}
    </div>
  );
};
