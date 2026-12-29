import React, { useState } from 'react';
import { LOCATIONS } from '../data/places';
import { LocationItem } from '../types';
import { PlaceCardMedia, PlacePlanButton } from './PlaceCardMedia';
import { BedDouble, MapPin, Phone, ExternalLink, Search } from 'lucide-react';
import { telHref } from '../lib/phone';

interface HotelsGuideProps {
  onFocusLocationOnMap?: (loc: LocationItem) => void;
}

export const HotelsGuide: React.FC<HotelsGuideProps> = ({ onFocusLocationOnMap }) => {
  const [filterType, setFilterType] = useState<'all' | 'luxury' | 'sur' | 'central'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const allHotels = LOCATIONS.filter((l) => l.category === 'hotel');

  const filteredHotels = allHotels.filter((hotel) => {
    if (filterType === 'luxury' && hotel.priceLevel !== '₺₺₺') return false;
    if (filterType === 'sur' && hotel.zone !== 'Sur') return false;
    if (filterType === 'central' && (hotel.zone === 'Sur' || hotel.priceLevel === '₺₺₺')) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = hotel.name.toLowerCase().includes(q);
      const matchZone = hotel.zone.toLowerCase().includes(q);
      const matchDesc = hotel.description.toLowerCase().includes(q);
      if (!matchName && !matchZone && !matchDesc) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-800">
          <span>Konaklama & Otel Rehberi</span>
          <span aria-hidden="true">·</span>
          <span>Güvenilir Oteller & Tarihi Sur Konakları</span>
        </div>
        <h2 className="mt-1 text-2xl lg:text-3xl font-serif-title font-bold text-stone-900">
          Diyarbakır Otelleri & Butik Taş Konaklar
        </h2>
        <p className="mt-2 text-sm text-stone-600 max-w-3xl leading-relaxed">
          Radisson Blu, Mövenpick, Novotel ve Dedeman gibi zincir otellerden; Sur İçi’nin otantik bazalt taş konaklarına ve bütçe dostu merkez otellerine kadar en iyi konaklama seçenekleri.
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
                  ? 'bg-indigo-700 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              Tümü ({allHotels.length})
            </button>
            <button
              onClick={() => setFilterType('luxury')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                filterType === 'luxury'
                  ? 'bg-indigo-700 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              5 Yıldız & Lüks
            </button>
            <button
              onClick={() => setFilterType('sur')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                filterType === 'sur'
                  ? 'bg-indigo-700 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              Sur İçi & Taş Konaklar
            </button>
            <button
              onClick={() => setFilterType('central')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                filterType === 'central'
                  ? 'bg-indigo-700 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              Yenişehir & Kayapınar
            </button>
          </div>

          <div className="relative sm:w-64">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Otel adı veya bölge ara..."
              className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/40"
            />
          </div>
        </div>
      </div>

      {/* Hotels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredHotels.map((hotel) => (
          <div
            key={hotel.id}
            className="group bg-white rounded-2xl border border-stone-200 shadow-xs hover:border-indigo-500/50 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
          >
            <div>
              <PlaceCardMedia place={hotel} subtitle={hotel.subcategory} />

              <div className="p-5">
                <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                  {hotel.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {hotel.features.slice(0, 3).map((feat) => (
                    <span
                      key={feat}
                      className="text-[10px] px-2 py-0.5 rounded bg-indigo-50 text-indigo-900 font-medium border border-indigo-100"
                    >
                      {feat}
                    </span>
                  ))}
                </div>

                {(hotel.priceLevel || hotel.phone) && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-stone-500">
                    {hotel.priceLevel && (
                      <span className="font-bold text-stone-800 bg-stone-100 px-2 py-0.5 rounded">
                        {hotel.priceLevel}
                      </span>
                    )}
                    {hotel.phone && (
                      <a
                        href={telHref(hotel.phone) ?? undefined}
                        className="inline-flex items-center gap-1 text-indigo-700 hover:underline font-medium"
                      >
                        <Phone className="w-3 h-3" />
                        <span>{hotel.phone}</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="px-5 py-3 bg-stone-50/70 border-t border-stone-100 flex items-center justify-between gap-2 text-xs">
              <PlacePlanButton place={hotel} />

              <div className="flex items-center gap-1.5 shrink-0">
                {onFocusLocationOnMap && (
                  <button
                    onClick={() => onFocusLocationOnMap(hotel)}
                    className="p-1.5 text-stone-600 hover:text-indigo-700 hover:bg-white rounded-lg"
                    title="Haritada Göster"
                  >
                    <MapPin className="w-4 h-4" />
                  </button>
                )}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotel.name + ' Diyarbakır')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-lg font-semibold text-[11px] transition-colors"
                >
                  <span>Yol Tarifi</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredHotels.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-stone-200 p-8">
          <BedDouble className="w-10 h-10 text-stone-300 mx-auto mb-2" />
          <h4 className="text-sm font-bold text-stone-800">Aramanıza uygun otel bulunamadı</h4>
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
