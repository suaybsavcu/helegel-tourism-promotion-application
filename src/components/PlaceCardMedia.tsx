import React from 'react';
import { Heart, Star, Plus, Check } from 'lucide-react';
import { LocationItem } from '../types';
import { getPlaceVisual } from '../utils/placeImages';
import { useTravelCloud } from '../contexts/TravelCloudContext';
import { useLanguage } from '../contexts/LanguageContext';

interface PlaceCardMediaProps {
  place: LocationItem;
  subtitle?: string;
}

export const PlaceCardMedia: React.FC<PlaceCardMediaProps> = ({ place, subtitle }) => {
  const visual = getPlaceVisual(place);
  const { isFavorite, toggleFavorite } = useTravelCloud();
  const { t } = useLanguage();
  const saved = isFavorite(place.id);

  return (
    <div className="relative h-36 w-full overflow-hidden rounded-t-2xl bg-stone-800">
      <img
        src={visual.src}
        alt={place.name}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className={`absolute inset-0 bg-gradient-to-t ${visual.gradient}`} />

      {/* Top row: zone tag & favorite/rating */}
      <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-2">
        <span className="px-2 py-0.5 rounded-md bg-stone-950/70 backdrop-blur-xs text-[10px] font-bold uppercase tracking-wider text-amber-300 border border-white/10 truncate max-w-[65%]">
          {place.zone}
          {subtitle ? ` · ${subtitle}` : ''}
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          {place.rating && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-950/75 backdrop-blur-xs text-white text-[11px] font-bold border border-white/10">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {place.rating}
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              void toggleFavorite(place);
            }}
            aria-label={saved ? t.savedFav : t.addFav}
            title={saved ? t.savedFav : t.addFav}
            className={`p-1.5 rounded-lg backdrop-blur-xs border transition-all ${
              saved
                ? 'bg-red-600 border-red-500 text-white shadow-sm'
                : 'bg-stone-950/65 border-white/15 text-white hover:bg-stone-900'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-white' : ''}`} />
          </button>
        </div>
      </div>

      {/* Bottom overlay: crisp place title */}
      <div className="absolute bottom-2.5 inset-x-3">
        <h4 className="text-sm sm:text-base font-bold text-white leading-snug line-clamp-2 drop-shadow-sm">
          {place.name}
        </h4>
      </div>
    </div>
  );
};

interface PlacePlanButtonProps {
  place: LocationItem;
}

export const PlacePlanButton: React.FC<PlacePlanButtonProps> = ({ place }) => {
  const { addQuickStop, removeQuickStop, isInQuickStops } = useTravelCloud();
  const { t } = useLanguage();
  const inPlan = isInQuickStops(place.id);

  return (
    <button
      type="button"
      onClick={() => (inPlan ? removeQuickStop(place.id) : addQuickStop(place))}
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
        inPlan
          ? 'bg-amber-100 text-amber-900 border border-amber-300'
          : 'bg-stone-100 hover:bg-amber-50 text-stone-700 hover:text-amber-900'
      }`}
      title={inPlan ? t.addedToPlan : t.addToPlan}
    >
      {inPlan ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
      <span>{inPlan ? t.addedToPlan : t.addToPlan}</span>
    </button>
  );
};
