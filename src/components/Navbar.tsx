import React, { useState } from 'react';
import {
  Smartphone,
  Compass,
  Bus,
  MapPin,
  Coffee,
  Trees,
  Utensils,
  HeartPulse,
  Home,
  Languages,
  Map,
  LayoutGrid,
  X,
  ChevronRight,
  BedDouble,
  ShoppingBag,
  Sparkles,
  Navigation,
  LogIn,
  LogOut,
  Landmark,
  Wallet,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useTravelCloud } from '../contexts/TravelCloudContext';
import { LanguageCode } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAndroidGuide: () => void;
}

export const ALL_SECTIONS = [
  {
    id: 'all',
    icon: Compass,
    iconBox: 'bg-amber-500 text-stone-950',
  },
  {
    id: 'map',
    icon: Map,
    iconBox: 'bg-stone-900 text-amber-400',
  },
  {
    id: 'planner',
    icon: Sparkles,
    iconBox: 'bg-amber-700 text-white',
  },
  {
    id: 'regional',
    icon: Navigation,
    iconBox: 'bg-amber-900 text-amber-200',
  },
  {
    id: 'tours',
    icon: MapPin,
    iconBox: 'bg-amber-800 text-amber-100',
  },
  {
    id: 'transit',
    icon: Bus,
    iconBox: 'bg-amber-600 text-white',
  },
  {
    id: 'cafes',
    icon: Coffee,
    iconBox: 'bg-red-700 text-white',
  },
  {
    id: 'parks',
    icon: Trees,
    iconBox: 'bg-emerald-700 text-white',
  },
  {
    id: 'food',
    icon: Utensils,
    iconBox: 'bg-orange-700 text-white',
  },
  {
    id: 'hotels',
    icon: BedDouble,
    iconBox: 'bg-indigo-700 text-white',
  },
  {
    id: 'shopping',
    icon: ShoppingBag,
    iconBox: 'bg-pink-700 text-white',
  },
  {
    id: 'health',
    icon: HeartPulse,
    iconBox: 'bg-blue-700 text-white',
  },
  {
    id: 'housing',
    icon: Home,
    iconBox: 'bg-stone-700 text-white',
  },
  {
    id: 'phrases',
    icon: Languages,
    iconBox: 'bg-amber-700 text-white',
  },
  {
    id: 'culture',
    icon: Landmark,
    iconBox: 'bg-stone-800 text-amber-300',
  },
  {
    id: 'budget',
    icon: Wallet,
    iconBox: 'bg-teal-700 text-white',
  },
];

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onOpenAndroidGuide }) => {
  const { lang, setLang, t } = useLanguage();
  const { user, signInWithGoogle, signOut, favorites } = useTravelCloud();
  const [isMenuDrawerOpen, setIsMenuDrawerOpen] = useState(false);

  const primaryDesktopIds = ['all', 'map', 'tours', 'regional', 'planner'];
  const primaryDesktopItems = ALL_SECTIONS.filter((item) => primaryDesktopIds.includes(item.id));
  const isSecondaryActive = !primaryDesktopIds.includes(activeTab);

  const handleSelect = (id: string) => {
    setActiveTab(id);
    setIsMenuDrawerOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 h-16">
            {/* Brand Wordmark */}
            <button
              onClick={() => handleSelect('all')}
              className="flex items-baseline gap-2 text-left shrink-0 group"
            >
              <span className="font-serif-title text-2xl font-bold tracking-tight text-stone-900 group-hover:text-amber-700 transition-colors">
                HELEGEL
              </span>
              <span className="hidden sm:inline-block text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/70">
                {t.brandSub}
              </span>
            </button>

            {/* Eye-catching Desktop Navigation Pill Dock */}
            <nav className="hidden lg:flex items-center gap-1 bg-stone-100 p-1 rounded-2xl border border-stone-200/80">
              {primaryDesktopItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const label = t.sections[item.id]?.shortLabel || item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 transition-all ${
                      isActive
                        ? 'bg-stone-900 text-amber-400 shadow-sm'
                        : 'text-stone-700 hover:text-stone-950 hover:bg-white/70'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}

              {/* Prominent Eye-Catching Full Menu Button */}
              <button
                onClick={() => setIsMenuDrawerOpen(true)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-extrabold rounded-xl whitespace-nowrap shrink-0 transition-all shadow-xs ${
                  isSecondaryActive
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{t.menuBtn}</span>
              </button>
            </nav>

            {/* Right Actions: Language Switcher + Google Auth + App Install */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Compact TR / EN / KU Switcher */}
              <div
                className="flex items-center bg-stone-100 p-0.5 rounded-xl border border-stone-200"
                role="group"
                aria-label="Language"
              >
                {(['tr', 'en', 'ku'] as LanguageCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={`px-2 py-1 text-[11px] font-extrabold uppercase rounded-lg transition-colors ${
                      lang === code
                        ? 'bg-stone-900 text-amber-400'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>

              {/* Google Sign-In / Profile Chip */}
              {user ? (
                <button
                  onClick={() => handleSelect('planner')}
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-stone-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl transition-colors"
                  title={user.displayName || 'Profil'}
                >
                  <span className="w-5 h-5 rounded-md bg-stone-900 text-amber-400 text-[10px] font-extrabold flex items-center justify-center">
                    {(user.displayName || 'G')[0].toUpperCase()}
                  </span>
                  <span className="max-w-[76px] truncate hidden xl:inline">{user.displayName}</span>
                  {favorites.length > 0 && (
                    <span className="text-[10px] font-extrabold text-red-700">♥{favorites.length}</span>
                  )}
                </button>
              ) : (
                <button
                  onClick={() => void signInWithGoogle()}
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-stone-800 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-xl transition-colors whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5 text-amber-700" />
                  <span className="hidden xl:inline">{t.signInBtn}</span>
                </button>
              )}

              <button
                onClick={onOpenAndroidGuide}
                className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-stone-800 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
                title={t.installApp}
              >
                <Smartphone className="w-3.5 h-3.5 text-amber-800" />
                <span className="hidden xl:inline">{t.installShort}</span>
              </button>

              <button
                onClick={() => setIsMenuDrawerOpen(true)}
                className="lg:hidden flex items-center gap-1.5 px-3 py-2 text-xs font-extrabold text-stone-950 bg-amber-500 hover:bg-amber-400 rounded-xl shadow-xs transition-colors"
                aria-label={t.menuTitle}
              >
                <LayoutGrid className="w-4 h-4" />
                <span>{t.menuBtn}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Eye-Catching Floating Dark Basalt Mobile Bottom Dock */}
      <nav
        aria-label="Mobil Alt Menü"
        className="fixed bottom-3 inset-x-3 z-40 lg:hidden bg-stone-900/95 backdrop-blur-md text-stone-300 border border-stone-800 rounded-2xl shadow-2xl"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1.5 max-w-lg mx-auto">
          {[
            { id: 'all', icon: Compass },
            { id: 'map', icon: Map },
            { id: 'regional', icon: Navigation },
            { id: 'planner', icon: Sparkles },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const label = t.sections[item.id]?.shortLabel || item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[10px] font-bold transition-all ${
                  isActive
                    ? 'text-amber-400 bg-stone-800/90'
                    : 'text-stone-400 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-stone-400'}`} />
                <span className="truncate max-w-[60px]">{label}</span>
              </button>
            );
          })}

          <button
            onClick={() => setIsMenuDrawerOpen(true)}
            className="flex flex-col items-center justify-center gap-1 py-1.5 mx-0.5 rounded-xl text-[11px] font-extrabold bg-amber-500 text-stone-950 shadow-md active:scale-95 transition-transform"
          >
            <LayoutGrid className="w-4 h-4" />
            <span>{t.menuBtn}</span>
          </button>
        </div>
      </nav>

      {/* Clean Full Menu Modal / Drawer (Works for both Mobile & Desktop) */}
      {isMenuDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-stone-950/65 backdrop-blur-xs sm:p-4">
          <div
            className="fixed inset-0"
            onClick={() => setIsMenuDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 bg-white w-full lg:max-w-3xl rounded-t-3xl lg:rounded-3xl border border-stone-200 max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-stone-900 text-white">
              <div>
                <h3 className="text-base font-bold text-amber-400">{t.menuTitle}</h3>
                <p className="text-xs text-stone-300">{t.menuSubtitle}</p>
              </div>
              <button
                onClick={() => setIsMenuDrawerOpen(false)}
                className="p-2 text-stone-300 hover:text-white rounded-xl hover:bg-stone-800 transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Account & Install strip inside Drawer */}
            <div className="px-5 py-3 bg-stone-50 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
              {user ? (
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-stone-900">{user.displayName}</span>
                  <span className="text-emerald-700 font-semibold">● {t.cloudSynced}</span>
                  <button
                    onClick={() => void signOut()}
                    className="ml-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-200 hover:bg-stone-300 text-stone-800 font-semibold"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>{t.signOutBtn}</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => void signInWithGoogle()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-900 text-amber-400 text-xs font-bold"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{t.signInBtn}</span>
                </button>
              )}

              <button
                onClick={() => {
                  setIsMenuDrawerOpen(false);
                  onOpenAndroidGuide();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-stone-800 text-xs font-semibold"
              >
                <Smartphone className="w-3.5 h-3.5 text-amber-700" />
                <span>{t.installApp}</span>
              </button>
            </div>

            {/* Crisp Grid Menu */}
            <div className="overflow-y-auto p-4 sm:p-6 grid grid-cols-2 sm:grid-cols-3 gap-3 pb-8">
              {ALL_SECTIONS.map((sec) => {
                const Icon = sec.icon;
                const isActive = activeTab === sec.id;
                const meta = t.sections[sec.id];
                return (
                  <button
                    key={sec.id}
                    onClick={() => handleSelect(sec.id)}
                    className={`group flex flex-col justify-between p-3.5 sm:p-4 rounded-2xl border text-left transition-all ${
                      isActive
                        ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-400/50 shadow-sm'
                        : 'bg-stone-50/70 border-stone-200 hover:bg-white hover:border-amber-600/40 hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className={`p-2.5 rounded-xl shadow-xs ${sec.iconBox}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-300 group-hover:text-amber-700 transition-colors" />
                    </div>
                    <div className="mt-3">
                      <div className="text-xs sm:text-sm font-bold text-stone-900 leading-tight">
                        {meta?.label || sec.id}
                      </div>
                      <div className="text-[11px] font-medium text-stone-500 mt-1">
                        {meta?.hint || ''}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
