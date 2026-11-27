import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { LocationItem, CategoryType } from '../types';
import { LOCATIONS } from '../data/places';
import { SUR_TOURS } from '../data/tours';
import { useLanguage } from '../contexts/LanguageContext';
import { useTravelCloud } from '../contexts/TravelCloudContext';
import { PlacePlanButton } from './PlaceCardMedia';
import {
  ExternalLink,
  Phone,
  Clock,
  Search,
  LocateFixed,
  Layers,
  Star,
  X,
  Heart,
} from 'lucide-react';

interface InteractiveMapProps {
  selectedCategory: CategoryType;
  onSelectCategory: (cat: CategoryType) => void;
  selectedTourId?: string | null;
  focusedLocation?: LocationItem | null;
  onSelectLocation?: (item: LocationItem) => void;
}

const getCategoryLabelTr = (cat: LocationItem['category']): string => {
  switch (cat) {
    case 'historic':
      return 'Tarihi & Kültür';
    case 'cafe':
      return 'Kafe & Kahve';
    case 'park':
      return 'Park & Yeşil Alan';
    case 'health':
      return 'Sağlık & Hastane';
    case 'food':
      return 'Lezzet Durağı';
    case 'hotel':
      return 'Otel & Konaklama';
    case 'shopping':
      return 'AVM, Eğlence & Çarşı';
    case 'regional':
      return 'Yakın Çevre Rotası';
    default:
      return cat;
  }
};

const getPinStyle = (cat: LocationItem['category']) => {
  switch (cat) {
    case 'historic':
      return { color: '#b45309', glyph: '★' };
    case 'cafe':
      return { color: '#b91c1c', glyph: 'C' };
    case 'park':
      return { color: '#047857', glyph: 'P' };
    case 'health':
      return { color: '#1d4ed8', glyph: '+' };
    case 'hotel':
      return { color: '#4338ca', glyph: 'O' };
    case 'shopping':
      return { color: '#be185d', glyph: 'A' };
    case 'regional':
      return { color: '#92400e', glyph: '◈' };
    default:
      return { color: '#44403c', glyph: '•' };
  }
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  selectedCategory,
  onSelectCategory,
  selectedTourId,
  focusedLocation,
  onSelectLocation,
}) => {
  const { t } = useLanguage();
  const { isFavorite, toggleFavorite } = useTravelCloud();

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);
  const userMarkerRef = useRef<L.CircleMarker | null>(null);

  const [activeItem, setActiveItem] = useState<LocationItem | null>(null);
  const [mapSearch, setMapSearch] = useState<string>('');
  const [mapStyle, setMapStyle] = useState<'street' | 'satellite'>('street');
  const [locating, setLocating] = useState<boolean>(false);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [37.9220, 40.2100],
        zoom: 13,
        zoomControl: false,
      });

      const streetLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(map);

      tileLayerRef.current = streetLayer;

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      const markersGroup = L.layerGroup().addTo(map);
      markersLayerRef.current = markersGroup;
      mapInstanceRef.current = map;

      setTimeout(() => {
        map.invalidateSize();
      }, 150);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        tileLayerRef.current = null;
        markersLayerRef.current = null;
        routeLayerRef.current = null;
        userMarkerRef.current = null;
      }
    };
  }, []);

  // Switch between Street and Satellite layers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const url =
      mapStyle === 'street'
        ? 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

    const attr =
      mapStyle === 'street'
        ? '&copy; OpenStreetMap'
        : '&copy; Esri Satellite';

    tileLayerRef.current = L.tileLayer(url, {
      attribution: attr,
      maxZoom: 19,
    }).addTo(map);
  }, [mapStyle]);

  // Focus specific location when passed from directories
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !focusedLocation) return;

    setActiveItem(focusedLocation);
    const zoomLevel = focusedLocation.category === 'regional' ? 12 : 16;
    map.setView([focusedLocation.lat, focusedLocation.lng], zoomLevel, { animate: true });
    setTimeout(() => {
      map.invalidateSize();
    }, 100);
  }, [focusedLocation]);

  // Zoom out to region when 'regional' category is picked manually
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || focusedLocation) return;
    if (selectedCategory === 'regional') {
      map.setView([38.01, 40.35], 9, { animate: true });
    }
  }, [selectedCategory, focusedLocation]);

  // Compute filtered locations
  const filteredLocations = LOCATIONS.filter((loc) => {
    if (selectedCategory !== 'all' && loc.category !== selectedCategory) return false;
    if (mapSearch.trim()) {
      const q = mapSearch.toLowerCase();
      const matchName = loc.name.toLowerCase().includes(q);
      const matchZone = loc.zone.toLowerCase().includes(q);
      const matchSub = (loc.subcategory || '').toLowerCase().includes(q);
      if (!matchName && !matchZone && !matchSub) return false;
    }
    return true;
  });

  // Update markers on map
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersLayerRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    filteredLocations.forEach((loc) => {
      const { color, glyph } = getPinStyle(loc.category);
      const isSelected = activeItem?.id === loc.id;
      const size = isSelected ? 34 : 28;

      const customIcon = L.divIcon({
        className: 'custom-marker-icon',
        html: `
          <div style="background-color: ${color}; width: ${size}px; height: ${size}px; border-radius: 9999px; border: ${
            isSelected ? '3px solid #fbbf24' : '2.5px solid #ffffff'
          }; box-shadow: 0 4px 10px -1px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: #ffffff; font-size: 11px; font-weight: 800; cursor: pointer;">
            ${glyph}
          </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([loc.lat, loc.lng], { icon: customIcon });
      marker.on('click', () => {
        setActiveItem(loc);
        if (onSelectLocation) onSelectLocation(loc);
        map.panTo([loc.lat, loc.lng], { animate: true });
      });

      markersGroup.addLayer(marker);
    });
  }, [selectedCategory, mapSearch, activeItem, onSelectLocation]);

  // Handle tour route polyline rendering
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (routeLayerRef.current) {
      map.removeLayer(routeLayerRef.current);
      routeLayerRef.current = null;
    }

    if (selectedTourId && !focusedLocation && !mapSearch.trim()) {
      const tour = SUR_TOURS.find((t) => t.id === selectedTourId);
      if (tour) {
        const tourCoords: [number, number][] = tour.stopIds
          .map((id) => {
            const place = LOCATIONS.find((p) => p.id === id);
            return place ? ([place.lat, place.lng] as [number, number]) : null;
          })
          .filter((coord): coord is [number, number] => coord !== null);

        if (tourCoords.length > 1) {
          const polyline = L.polyline(tourCoords, {
            color: '#b45309',
            weight: 4,
            opacity: 0.85,
            dashArray: '8, 8',
          }).addTo(map);

          routeLayerRef.current = polyline;
          if (selectedCategory === 'historic') {
            map.fitBounds(polyline.getBounds(), { padding: [50, 50] });
          }
        }
      }
    }
  }, [selectedTourId, focusedLocation, mapSearch, selectedCategory]);

  const handleJumpToLocation = (loc: LocationItem) => {
    setActiveItem(loc);
    setMapSearch('');
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([loc.lat, loc.lng], 16, { animate: true });
    }
  };

  const handleLocateUser = () => {
    if (!navigator.geolocation) {
      setLocationNotice('Tarayıcınız konum özelliğini desteklemiyor.');
      return;
    }
    setLocating(true);
    setLocationNotice(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const map = mapInstanceRef.current;
        if (map) {
          if (userMarkerRef.current) {
            map.removeLayer(userMarkerRef.current);
          }
          userMarkerRef.current = L.circleMarker([latitude, longitude], {
            radius: 9,
            fillColor: '#2563eb',
            color: '#ffffff',
            weight: 3,
            fillOpacity: 1,
          })
            .addTo(map)
            .bindPopup('Şu an buradasınız')
            .openPopup();

          map.setView([latitude, longitude], 15, { animate: true });
        }
        setLocating(false);
      },
      () => {
        setLocating(false);
        setLocationNotice('Konum izni verilmedi veya konum alınamadı.');
        setTimeout(() => setLocationNotice(null), 3500);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const setViewSur = () => mapInstanceRef.current?.setView([37.9135, 40.2370], 15, { animate: true });
  const setView75 = () => mapInstanceRef.current?.setView([37.9480, 40.1580], 14, { animate: true });
  const setViewOfisForum = () => mapInstanceRef.current?.setView([37.9320, 40.2080], 14, { animate: true });
  const setViewAll = () => mapInstanceRef.current?.setView([37.9280, 40.1950], 12, { animate: true });
  const setViewRegion = () => mapInstanceRef.current?.setView([38.0100, 40.3500], 9, { animate: true });

  return (
    <div className="space-y-3">
      {/* Top Map Search & Quick Focus Toolbar (Outside map surface for zero obstruction) */}
      <div className="bg-white rounded-2xl p-3 border border-stone-200 shadow-xs space-y-2.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          {/* Map Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={mapSearch}
              onChange={(e) => setMapSearch(e.target.value)}
              placeholder={t.mapSearchPlaceholder}
              className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-9 pr-8 py-2 text-xs font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-600/40"
            />
            {mapSearch && (
              <button
                onClick={() => setMapSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                aria-label="Clear"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Live Quick-Jump Search Results */}
            {mapSearch.trim().length > 0 && filteredLocations.length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 bg-white rounded-xl border border-stone-200 shadow-xl z-[1100] max-h-56 overflow-y-auto divide-y divide-stone-100">
                {filteredLocations.slice(0, 6).map((loc) => (
                  <button
                    key={loc.id}
                    onClick={() => handleJumpToLocation(loc)}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-amber-50 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-bold text-stone-900">{loc.name}</div>
                      <div className="text-[11px] text-stone-500">
                        {getCategoryLabelTr(loc.category)} · {loc.zone}
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-amber-800 shrink-0">→</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Zone Jumpers */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar shrink-0">
            <button
              onClick={setViewSur}
              className="px-2.5 py-1.5 text-xs font-semibold bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 rounded-lg whitespace-nowrap transition-colors"
            >
              {t.zoneSur}
            </button>
            <button
              onClick={setView75}
              className="px-2.5 py-1.5 text-xs font-semibold bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 rounded-lg whitespace-nowrap transition-colors"
            >
              {t.zone75}
            </button>
            <button
              onClick={setViewOfisForum}
              className="px-2.5 py-1.5 text-xs font-semibold bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 rounded-lg whitespace-nowrap transition-colors"
            >
              {t.zoneOfis}
            </button>
            <button
              onClick={setViewAll}
              className="px-2.5 py-1.5 text-xs font-semibold bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 rounded-lg whitespace-nowrap transition-colors"
            >
              {t.zoneAll}
            </button>
            <button
              onClick={setViewRegion}
              className="px-2.5 py-1.5 text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-lg whitespace-nowrap transition-colors border border-amber-200/70"
            >
              {t.zoneRegion}
            </button>
          </div>
        </div>

        {/* Clean Category Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {[
            { id: 'all', label: `${t.catAll} (${LOCATIONS.length})`, activeClass: 'bg-stone-900 text-white' },
            { id: 'historic', label: t.catHistoric, activeClass: 'bg-amber-700 text-white' },
            { id: 'regional', label: t.catRegional, activeClass: 'bg-amber-900 text-amber-200' },
            { id: 'cafe', label: t.catCafe, activeClass: 'bg-red-700 text-white' },
            { id: 'park', label: t.catPark, activeClass: 'bg-emerald-700 text-white' },
            { id: 'hotel', label: t.catHotel, activeClass: 'bg-indigo-700 text-white' },
            { id: 'shopping', label: t.catShopping, activeClass: 'bg-pink-700 text-white' },
            { id: 'health', label: t.catHealth, activeClass: 'bg-blue-700 text-white' },
          ].map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id as CategoryType)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isSelected ? `${cat.activeClass} shadow-xs` : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Map Canvas Container */}
      <div className="relative w-full h-[500px] lg:h-[600px] rounded-2xl overflow-hidden border border-stone-200 shadow-sm bg-stone-100">
        {/* Top-Right Floating Map Controls: GPS Locate + Street/Satellite Toggle */}
        <div className="absolute top-3 right-3 z-[1000] flex flex-col gap-2">
          <button
            onClick={handleLocateUser}
            disabled={locating}
            className="flex items-center gap-1.5 px-3 py-2 bg-white/95 hover:bg-white text-stone-900 text-xs font-bold rounded-xl border border-stone-200 shadow-md transition-colors"
          >
            <LocateFixed className={`w-4 h-4 text-blue-600 ${locating ? 'animate-spin' : ''}`} />
            <span>{locating ? t.locating : t.myLocation}</span>
          </button>

          <button
            onClick={() => setMapStyle((s) => (s === 'street' ? 'satellite' : 'street'))}
            className="flex items-center gap-1.5 px-3 py-2 bg-white/95 hover:bg-white text-stone-900 text-xs font-bold rounded-xl border border-stone-200 shadow-md transition-colors"
          >
            <Layers className="w-4 h-4 text-amber-700" />
            <span>{mapStyle === 'street' ? t.satelliteView : t.streetView}</span>
          </button>
        </div>

        {/* Geolocation Feedback Toast */}
        {locationNotice && (
          <div className="absolute top-3 left-3 z-[1000] bg-stone-900/90 text-white text-xs px-3 py-2 rounded-xl shadow-lg">
            {locationNotice}
          </div>
        )}

        {/* Map Surface */}
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Active Location Detail Sheet (Bottom Float) */}
        {activeItem && (
          <div className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-[1000] bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-stone-200 shadow-xl transition-all">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-stone-500 mb-1">
                  <span className="font-bold text-amber-800">{getCategoryLabelTr(activeItem.category)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeItem.zone}</span>
                  {activeItem.rating && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-0.5 font-bold text-amber-700">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        {activeItem.rating}
                      </span>
                    </>
                  )}
                </div>
                <h4 className="text-base font-bold text-stone-900 leading-tight">
                  {activeItem.name}
                </h4>
              </div>
              <button
                onClick={() => setActiveItem(null)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-md"
                aria-label="Kapat"
              >
                ✕
              </button>
            </div>

            <p className="mt-2 text-xs text-stone-600 line-clamp-2">
              {activeItem.description}
            </p>

            {activeItem.features.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {activeItem.features.slice(0, 3).map((f) => (
                  <span
                    key={f}
                    className="text-[10px] px-2 py-0.5 rounded bg-stone-100 text-stone-700 font-medium"
                  >
                    {f}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600">
              {activeItem.hours && (
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-stone-400" />
                  <span>{activeItem.hours}</span>
                </div>
              )}
              {activeItem.phone && (
                <div className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-stone-400" />
                  <a href={`tel:${activeItem.phone}`} className="hover:text-blue-700 font-medium">
                    {activeItem.phone}
                  </a>
                </div>
              )}
              {activeItem.priceLevel && (
                <span className="font-semibold text-stone-700">Fiyat: {activeItem.priceLevel}</span>
              )}
            </div>

            <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void toggleFavorite(activeItem)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
                    isFavorite(activeItem.id)
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-stone-100 hover:bg-stone-200 text-stone-800 border-stone-200'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${isFavorite(activeItem.id) ? 'fill-white' : ''}`}
                  />
                  <span>{isFavorite(activeItem.id) ? t.savedFav : t.addFav}</span>
                </button>
                <PlacePlanButton place={activeItem} />
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${activeItem.lat},${activeItem.lng}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-amber-800 hover:bg-amber-900 rounded-lg shadow-xs transition-colors shrink-0"
              >
                <span>{t.directions}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        )}

        {/* Active Pin Count Notice */}
        <div className="absolute bottom-2 left-2 z-[990] bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-stone-200 text-[10px] font-semibold text-stone-600">
          {filteredLocations.length} {t.showingPoints}
        </div>
      </div>
    </div>
  );
};
