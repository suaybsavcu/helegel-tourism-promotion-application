import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  FavoritePlace,
  ItineraryStop,
  LanguageCode,
  LocationItem,
  TripItinerary,
} from '../types';
import { useLanguage } from './LanguageContext';

interface TravelCloudContextValue {
  user: User | null;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  favorites: FavoritePlace[];
  isFavorite: (locationId: string) => boolean;
  toggleFavorite: (loc: LocationItem) => Promise<void>;
  itineraries: TripItinerary[];
  saveItinerary: (data: {
    id?: string;
    title: string;
    days: number;
    lang: LanguageCode;
    interestsSummary?: string;
    stops: ItineraryStop[];
  }) => Promise<string | null>;
  deleteItinerary: (itineraryId: string) => Promise<void>;
  quickStops: ItineraryStop[];
  addQuickStop: (loc: LocationItem) => void;
  removeQuickStop: (locationId: string) => void;
  clearQuickStops: () => void;
  isInQuickStops: (locationId: string) => boolean;
  toastMessage: string | null;
}

const GUEST_FAVS_KEY = 'helegel_guest_favs_v1';
const GUEST_QUICK_KEY = 'helegel_guest_quick_stops_v1';

const TravelCloudContext = createContext<TravelCloudContextValue | undefined>(undefined);

function sanitizeDocId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return cleaned || `item-${Date.now()}`;
}

export const TravelCloudProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [cloudFavorites, setCloudFavorites] = useState<FavoritePlace[]>([]);
  const [guestFavorites, setGuestFavorites] = useState<FavoritePlace[]>(() => {
    try {
      const raw = localStorage.getItem(GUEST_FAVS_KEY);
      return raw ? (JSON.parse(raw) as FavoritePlace[]) : [];
    } catch {
      return [];
    }
  });

  const [itineraries, setItineraries] = useState<TripItinerary[]>([]);
  const [quickStops, setQuickStops] = useState<ItineraryStop[]>(() => {
    try {
      const raw = localStorage.getItem(GUEST_QUICK_KEY);
      return raw ? (JSON.parse(raw) as ItineraryStop[]) : [];
    } catch {
      return [];
    }
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // Persist guest favorites locally
  useEffect(() => {
    try {
      localStorage.setItem(GUEST_FAVS_KEY, JSON.stringify(guestFavorites));
    } catch {
      // ignore storage error
    }
  }, [guestFavorites]);

  // Persist quick stops locally
  useEffect(() => {
    try {
      localStorage.setItem(GUEST_QUICK_KEY, JSON.stringify(quickStops));
    } catch {
      // ignore storage error
    }
  }, [quickStops]);

  // Auth listener + profile sync + guest-to-cloud migration
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);

      if (nextUser) {
        try {
          const userRef = doc(db, 'users', nextUser.uid);
          const safeDisplayName = (nextUser.displayName || 'Diyarbakır Gezgini')
            .trim()
            .slice(0, 100);
          await setDoc(
            userRef,
            {
              uid: nextUser.uid,
              displayName: safeDisplayName,
              preferredLang: lang,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );

          // Sync any guest favorites into user's Firestore collection
          if (guestFavorites.length > 0) {
            for (const gFav of guestFavorites) {
              const safeLocId = sanitizeDocId(gFav.locationId);
              const favRef = doc(db, 'users', nextUser.uid, 'favorites', safeLocId);
              await setDoc(
                favRef,
                {
                  locationId: safeLocId,
                  userId: nextUser.uid,
                  placeName: String(gFav.placeName).slice(0, 120),
                  category: gFav.category,
                  zone: String(gFav.zone).slice(0, 60),
                  createdAt: serverTimestamp(),
                },
                { merge: false }
              ).catch(() => {
                // ignore if already exists
              });
            }
            setGuestFavorites([]);
          }
        } catch (err) {
          console.error('Profile sync warning:', err);
        }
      }
    });

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update preferred language on profile when user switches language
  useEffect(() => {
    if (!user) return;
    const userRef = doc(db, 'users', user.uid);
    const safeDisplayName = (user.displayName || 'Diyarbakır Gezgini').trim().slice(0, 100);
    setDoc(
      userRef,
      {
        uid: user.uid,
        displayName: safeDisplayName,
        preferredLang: lang,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    ).catch(() => {
      // non-fatal language sync error
    });
  }, [lang, user]);

  // Real-time Firestore listeners for signed-in user's favorites & itineraries
  useEffect(() => {
    if (!user) {
      setCloudFavorites([]);
      setItineraries([]);
      return;
    }

    const favPath = `users/${user.uid}/favorites`;
    const favQuery = query(collection(db, favPath), where('userId', '==', user.uid));
    const unsubFavs = onSnapshot(
      favQuery,
      (snap) => {
        const items: FavoritePlace[] = snap.docs.map((d) => d.data() as FavoritePlace);
        setCloudFavorites(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, favPath);
      }
    );

    const itinPath = `users/${user.uid}/itineraries`;
    const itinQuery = query(collection(db, itinPath), where('userId', '==', user.uid));
    const unsubItins = onSnapshot(
      itinQuery,
      (snap) => {
        const items: TripItinerary[] = snap.docs.map((d) => d.data() as TripItinerary);
        items.sort((a, b) => {
          const aSec = (a.updatedAt as { seconds?: number } | undefined)?.seconds || 0;
          const bSec = (b.updatedAt as { seconds?: number } | undefined)?.seconds || 0;
          return bSec - aSec;
        });
        setItineraries(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, itinPath);
      }
    );

    return () => {
      unsubFavs();
      unsubItins();
    };
  }, [user]);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Google hesabınız bağlandı.');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-blocked') {
        setAuthError('Tarayıcı açılır pencereyi engelledi. Lütfen popup izni verip tekrar deneyin.');
      } else if (code === 'auth/popup-closed-by-user') {
        // user dismissed
      } else {
        setAuthError(err instanceof Error ? err.message : 'Giriş yapılamadı.');
      }
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    showToast('Hesaptan çıkış yapıldı.');
  };

  const favorites = user ? cloudFavorites : guestFavorites;

  const isFavorite = (locationId: string) =>
    favorites.some((f) => f.locationId === locationId);

  const toggleFavorite = async (loc: LocationItem) => {
    const safeId = sanitizeDocId(loc.id);
    const exists = favorites.some((f) => f.locationId === safeId);

    if (!user) {
      if (exists) {
        setGuestFavorites((prev) => prev.filter((f) => f.locationId !== safeId));
        showToast(`${loc.name} favorilerden çıkarıldı.`);
      } else {
        setGuestFavorites((prev) => [
          ...prev,
          {
            locationId: safeId,
            userId: 'guest',
            placeName: loc.name.slice(0, 120),
            category: loc.category,
            zone: loc.zone.slice(0, 60),
          },
        ]);
        showToast(`${loc.name} eklendi (Bulut senkronu için giriş yapın).`);
      }
      return;
    }

    const docPath = `users/${user.uid}/favorites/${safeId}`;
    const docRef = doc(db, 'users', user.uid, 'favorites', safeId);

    try {
      if (exists) {
        await deleteDoc(docRef);
        showToast(`${loc.name} favorilerden çıkarıldı.`);
      } else {
        await setDoc(docRef, {
          locationId: safeId,
          userId: user.uid,
          placeName: loc.name.slice(0, 120),
          category: loc.category,
          zone: loc.zone.slice(0, 60),
          createdAt: serverTimestamp(),
        });
        showToast(`${loc.name} bulut favorilerinize kaydedildi.`);
      }
    } catch (err) {
      handleFirestoreError(err, exists ? OperationType.DELETE : OperationType.CREATE, docPath);
    }
  };

  const saveItinerary: TravelCloudContextValue['saveItinerary'] = async (data) => {
    if (!user) {
      setAuthError('Gezi planını buluta kaydetmek için Google hesabınızla giriş yapmalısınız.');
      return null;
    }

    const itinId = sanitizeDocId(data.id || `plan-${Date.now()}`);
    const docPath = `users/${user.uid}/itineraries/${itinId}`;
    const docRef = doc(db, 'users', user.uid, 'itineraries', itinId);

    const sanitizedStops: ItineraryStop[] = data.stops.slice(0, 24).map((s) => ({
      day: Math.min(Math.max(Math.round(Number(s.day) || 1), 1), 5),
      time: String(s.time || '10:00').slice(0, 20),
      title: String(s.title || 'Durak').slice(0, 120),
      locationId: sanitizeDocId(s.locationId),
      ...(s.category ? { category: String(s.category).slice(0, 20) } : {}),
      ...(s.tip ? { tip: String(s.tip).slice(0, 240) } : {}),
    }));

    if (sanitizedStops.length === 0) return null;

    try {
      await setDoc(docRef, {
        id: itinId,
        userId: user.uid,
        title: String(data.title || 'Diyarbakır Gezi Planım').slice(0, 120),
        days: Math.min(Math.max(Math.round(Number(data.days) || 1), 1), 5),
        lang: data.lang,
        ...(data.interestsSummary
          ? { interestsSummary: String(data.interestsSummary).slice(0, 200) }
          : {}),
        stops: sanitizedStops,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Gezi planı bulut hesabınıza kaydedildi.');
      return itinId;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, docPath);
    }
  };

  const deleteItinerary = async (itineraryId: string) => {
    if (!user) return;
    const safeId = sanitizeDocId(itineraryId);
    const docPath = `users/${user.uid}/itineraries/${safeId}`;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'itineraries', safeId));
      showToast('Gezi planı silindi.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, docPath);
    }
  };

  const isInQuickStops = (locationId: string) =>
    quickStops.some((s) => s.locationId === locationId);

  const addQuickStop = (loc: LocationItem) => {
    const safeId = sanitizeDocId(loc.id);
    if (quickStops.some((s) => s.locationId === safeId)) {
      showToast(`${loc.name} zaten gezi listenizde.`);
      return;
    }
    const nextSlotHour = 9 + (quickStops.length % 10);
    const timeStr = `${String(nextSlotHour).padStart(2, '0')}:00`;
    setQuickStops((prev) => [
      ...prev.slice(0, 23),
      {
        day: Math.min(Math.floor(prev.length / 5) + 1, 5),
        time: timeStr,
        title: loc.name.slice(0, 120),
        locationId: safeId,
        category: loc.category,
        tip: loc.popularFor ? loc.popularFor.slice(0, 220) : loc.zone,
      },
    ]);
    showToast(`${loc.name} kişisel plan taslağınıza eklendi.`);
  };

  const removeQuickStop = (locationId: string) => {
    setQuickStops((prev) => prev.filter((s) => s.locationId !== locationId));
  };

  const clearQuickStops = () => {
    setQuickStops([]);
  };

  return (
    <TravelCloudContext.Provider
      value={{
        user,
        authLoading,
        authError,
        clearAuthError: () => setAuthError(null),
        signInWithGoogle,
        signOut,
        favorites,
        isFavorite,
        toggleFavorite,
        itineraries,
        saveItinerary,
        deleteItinerary,
        quickStops,
        addQuickStop,
        removeQuickStop,
        clearQuickStops,
        isInQuickStops,
        toastMessage,
      }}
    >
      {children}
    </TravelCloudContext.Provider>
  );
};

export function useTravelCloud(): TravelCloudContextValue {
  const ctx = useContext(TravelCloudContext);
  if (!ctx) {
    throw new Error('useTravelCloud must be used within TravelCloudProvider');
  }
  return ctx;
}
