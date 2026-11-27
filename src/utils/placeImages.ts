import surHistoricImg from '../assets/images/diyarbakir_sur_historic_1795796376060.jpg';
import cafeHanImg from '../assets/images/diyarbakir_cafe_han_1795796377138.jpg';
import hevselParkImg from '../assets/images/diyarbakir_hevsel_park_1795796377729.jpg';
import regionalZerzevanImg from '../assets/images/diyarbakir_regional_zerzevan_1795796377229.jpg';
import hotelShoppingImg from '../assets/images/diyarbakir_hotel_shopping_1795796378673.jpg';
import { LocationItem } from '../types';

export interface PlaceVisual {
  src: string;
  gradient: string;
  badgeColor: string;
}

export function getPlaceVisual(
  place: Pick<LocationItem, 'category' | 'zone' | 'subcategory'>
): PlaceVisual {
  switch (place.category) {
    case 'historic':
    case 'food':
      return {
        src: surHistoricImg,
        gradient: 'from-stone-950/80 via-stone-900/30 to-transparent',
        badgeColor: 'bg-amber-500 text-stone-950',
      };
    case 'cafe':
      return {
        src: cafeHanImg,
        gradient: 'from-stone-950/80 via-stone-900/30 to-transparent',
        badgeColor: 'bg-red-600 text-white',
      };
    case 'park':
      return {
        src: hevselParkImg,
        gradient: 'from-emerald-950/80 via-stone-900/25 to-transparent',
        badgeColor: 'bg-emerald-600 text-white',
      };
    case 'regional':
      return {
        src: regionalZerzevanImg,
        gradient: 'from-stone-950/85 via-stone-900/30 to-transparent',
        badgeColor: 'bg-amber-600 text-white',
      };
    case 'hotel':
    case 'shopping':
    case 'health':
    default:
      return {
        src: place.zone === 'Sur' ? surHistoricImg : hotelShoppingImg,
        gradient: 'from-stone-950/80 via-stone-900/30 to-transparent',
        badgeColor:
          place.category === 'hotel'
            ? 'bg-indigo-600 text-white'
            : place.category === 'shopping'
              ? 'bg-pink-600 text-white'
              : 'bg-blue-600 text-white',
      };
  }
}
