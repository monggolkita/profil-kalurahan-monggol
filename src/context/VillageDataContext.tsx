'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  deleteImageAsset,
  MediaApiError,
  uploadImageAsset,
} from '../lib/mediaUtils';
import { ApiError, type PublishableTable, villageRepository } from '../services/villageRepository';
import type {
  AdminUser,
  GalleryPhoto,
  InfographicsData,
  NewsArticle,
  Official,
  TourismSpot,
  UmkmProduct,
  VillageDatabase,
  VillagePotential,
  VillageProfile,
} from '../types/village';

interface AuthStatusInfo {
  hasEnvPasscode: boolean;
  needsBootstrap: boolean;
  supabaseConfigured: boolean;
  supabaseSchemaReady?: boolean;
  supabaseAdminBootstrapped: boolean | null;
  cloudinaryConfigured: boolean;
  localFallbackAllowed?: boolean;
}

export const EMPTY_VILLAGE_DB: VillageDatabase = {
  profile: {
    id: 'kalurahan-monggol',
    name: 'Kalurahan Monggol',
    kapanewon: 'Kapanewon Saptosari',
    kabupaten: 'Kabupaten Gunungkidul',
    provinsi: 'Daerah Istimewa Yogyakarta',
    tagline: 'Portal Informasi Resmi Kalurahan Monggol',
    shortDescription:
      'Portal informasi resmi Kalurahan Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul.',
    geographyOverview: '',
    areaOverview: '',
    historySummary: '',
    historyParagraphs: [],
    vision: '',
    missions: [],
    boundaries: [],
    officeAddressPlaceholder: 'Balai Kalurahan Monggol, Kapanewon Saptosari, Gunungkidul',
    serviceHoursPlaceholder: 'Senin – Kamis: 08.00 – 15.00 WIB · Jumat: 08.00 – 11.30 WIB',
    contactPlaceholder: {
      phone: '',
      email: '',
      website: '',
    },
    lurahWelcome: {
      namePlaceholder: 'Lurah Monggol',
      position: 'Lurah Monggol',
      message: '',
      extendedMessage: [],
      photo: {
        assetKey: 'lurahPortrait',
        alt: 'Potret Lurah Monggol',
      },
    },
    heroPhoto: {
      assetKey: 'heroLandscape',
      alt: 'Pemandangan lanskap perbukitan kapur dan permukiman pedesaan Gunungkidul pada pagi hari',
    },
    areaPhoto: {
      assetKey: 'agricultureTerraces',
      alt: 'Bentang alam lahan pertanian terasering batu kapur di wilayah perbukitan Gunungkidul',
      caption:
        'Fig. 1 — Karakteristik lahan tegalan berteras di kawasan perbukitan kapur selatan Gunungkidul.',
    },
    isPublished: false,
  },
  officials: [],
  infographics: {
    summaryStats: [],
    ageDistribution: [],
    livelihoodDistribution: [],
    educationDistribution: [],
    padukuhanList: [],
  },
  potentials: [],
  tourismSpots: [],
  news: [],
  umkmProducts: [],
  galleryPhotos: [],
};

export function normalizeVillageDatabase(raw?: Partial<VillageDatabase> | null): VillageDatabase {
  const baseProfile = EMPTY_VILLAGE_DB.profile;
  const rawProfile = raw?.profile;
  const rawLurah = rawProfile?.lurahWelcome;
  const rawHeroPhoto = rawProfile?.heroPhoto;
  const rawAreaPhoto = rawProfile?.areaPhoto;

  return {
    profile: {
      ...baseProfile,
      ...(rawProfile || {}),
      historyParagraphs: Array.isArray(rawProfile?.historyParagraphs)
        ? rawProfile.historyParagraphs
        : baseProfile.historyParagraphs,
      missions: Array.isArray(rawProfile?.missions) ? rawProfile.missions : baseProfile.missions,
      boundaries: Array.isArray(rawProfile?.boundaries)
        ? rawProfile.boundaries
        : baseProfile.boundaries,
      contactPlaceholder: {
        ...baseProfile.contactPlaceholder,
        ...(rawProfile?.contactPlaceholder || {}),
      },
      lurahWelcome: {
        ...baseProfile.lurahWelcome,
        ...(rawLurah || {}),
        extendedMessage: Array.isArray(rawLurah?.extendedMessage)
          ? rawLurah.extendedMessage
          : baseProfile.lurahWelcome.extendedMessage,
        photo: {
          ...baseProfile.lurahWelcome.photo,
          ...(rawLurah?.photo || {}),
          assetKey: rawLurah?.photo?.url?.trim()
            ? undefined
            : (rawLurah?.photo?.assetKey ?? baseProfile.lurahWelcome.photo.assetKey),
        },
      },
      heroPhoto: {
        ...baseProfile.heroPhoto!,
        ...(rawHeroPhoto || {}),
        assetKey: rawHeroPhoto?.url?.trim()
          ? undefined
          : (rawHeroPhoto?.assetKey ?? baseProfile.heroPhoto!.assetKey),
      },
      areaPhoto: {
        ...baseProfile.areaPhoto!,
        ...(rawAreaPhoto || {}),
        assetKey: rawAreaPhoto?.url?.trim()
          ? undefined
          : (rawAreaPhoto?.assetKey ?? baseProfile.areaPhoto!.assetKey),
      },
    },
    officials: Array.isArray(raw?.officials) ? raw.officials : [],
    infographics: {
      summaryStats: Array.isArray(raw?.infographics?.summaryStats)
        ? raw.infographics.summaryStats
        : [],
      ageDistribution: Array.isArray(raw?.infographics?.ageDistribution)
        ? raw.infographics.ageDistribution
        : [],
      livelihoodDistribution: Array.isArray(raw?.infographics?.livelihoodDistribution)
        ? raw.infographics.livelihoodDistribution
        : [],
      educationDistribution: Array.isArray(raw?.infographics?.educationDistribution)
        ? raw.infographics.educationDistribution
        : [],
      padukuhanList: Array.isArray(raw?.infographics?.padukuhanList)
        ? raw.infographics.padukuhanList
        : [],
    },
    potentials: Array.isArray(raw?.potentials) ? raw.potentials : [],
    tourismSpots: Array.isArray(raw?.tourismSpots) ? raw.tourismSpots : [],
    news: Array.isArray(raw?.news) ? raw.news : [],
    umkmProducts: Array.isArray(raw?.umkmProducts) ? raw.umkmProducts : [],
    galleryPhotos: Array.isArray(raw?.galleryPhotos) ? raw.galleryPhotos : [],
  };
}

interface VillageDataContextValue {
  publicData: VillageDatabase;
  adminData: VillageDatabase;
  adminUsers: AdminUser[];
  loadingPublic: boolean;
  publicError: string | null;
  authUser: AdminUser | null;
  authToken: string | null;
  authStatus: AuthStatusInfo;
  refreshPublic: (force?: boolean) => Promise<void>;
  refreshAdmin: (tokenOverride?: string) => Promise<void>;
  refreshAdminUsers: (tokenOverride?: string) => Promise<void>;
  refreshAuthStatus: () => Promise<void>;
  bootstrapAdmin: (payload: {
    name: string;
    email: string;
    password: string;
    bootstrapToken?: string;
  }) => Promise<void>;
  loginAdmin: (payload: { email: string; password: string }) => Promise<void>;
  logoutAdmin: () => Promise<void>;
  uploadMedia: (file: File) => Promise<{ url: string; publicId?: string; provider: string }>;
  deleteMedia: (publicId: string) => Promise<void>;
  saveProfile: (profile: VillageProfile) => Promise<VillageProfile>;
  createOfficial: (payload: Omit<Official, 'id'>) => Promise<void>;
  updateOfficial: (id: string, payload: Partial<Official>) => Promise<void>;
  deleteOfficial: (id: string) => Promise<void>;
  saveInfographics: (data: InfographicsData) => Promise<InfographicsData>;
  createPotential: (payload: Omit<VillagePotential, 'id'>) => Promise<void>;
  updatePotential: (id: string, payload: Partial<VillagePotential>) => Promise<void>;
  deletePotential: (id: string) => Promise<void>;
  createTourism: (payload: Omit<TourismSpot, 'id'>) => Promise<void>;
  updateTourism: (id: string, payload: Partial<TourismSpot>) => Promise<void>;
  deleteTourism: (id: string) => Promise<void>;
  createNews: (payload: Omit<NewsArticle, 'id'>) => Promise<void>;
  updateNews: (id: string, payload: Partial<NewsArticle>) => Promise<void>;
  deleteNews: (id: string) => Promise<void>;
  createUmkm: (payload: Omit<UmkmProduct, 'id'>) => Promise<void>;
  updateUmkm: (id: string, payload: Partial<UmkmProduct>) => Promise<void>;
  deleteUmkm: (id: string) => Promise<void>;
  createGallery: (payload: Omit<GalleryPhoto, 'id'>) => Promise<void>;
  updateGallery: (id: string, payload: Partial<GalleryPhoto>) => Promise<void>;
  deleteGallery: (id: string) => Promise<void>;
  publishContent: (
    table: PublishableTable,
    id: string,
    publish: boolean,
    markNonPrototype?: boolean
  ) => Promise<void>;
  createAdminUserAccount: (payload: {
    email: string;
    fullName: string;
    password: string;
  }) => Promise<void>;
  updateAdminUserAccount: (
    id: string,
    payload: { fullName?: string; isActive?: boolean }
  ) => Promise<void>;
  deleteAdminUserAccount: (id: string) => Promise<void>;
}

const VillageDataContext = createContext<VillageDataContextValue | null>(null);

export const VillageDataProvider: React.FC<{
  children: React.ReactNode;
  initialPublicData?: VillageDatabase;
  initialPublicError?: string | null;
}> = ({ children, initialPublicData, initialPublicError = null }) => {
  const [publicData, setPublicData] = useState<VillageDatabase>(() =>
    normalizeVillageDatabase(initialPublicData)
  );
  const [adminData, setAdminData] = useState<VillageDatabase>(EMPTY_VILLAGE_DB);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [loadingPublic, setLoadingPublic] = useState<boolean>(!initialPublicData);
  const [publicError, setPublicError] = useState<string | null>(initialPublicError);

  // Token sesi admin disimpan strictly di memori React (bukan localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AdminUser | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatusInfo>({
    hasEnvPasscode: false,
    needsBootstrap: false,
    supabaseConfigured: false,
    supabaseAdminBootstrapped: null,
    cloudinaryConfigured: false,
  });

  const pathname = usePathname();
  const router = useRouter();
  const lastPublicFetchRef = useRef<number>(0);
  const publicSeqRef = useRef<number>(0);
  const adminSeqRef = useRef<number>(0);
  const prevPathnameRef = useRef<string | null>(null);
  const syncChannelRef = useRef<BroadcastChannel | null>(null);
  const authTokenRef = useRef<string | null>(null);
  const refreshTokenRef = useRef<string | null>(null);
  const refreshPromiseRef = useRef<Promise<string | null> | null>(null);
  authTokenRef.current = authToken;

  const isLiveItem = useCallback(
    (item: { status?: string; isPrototype?: boolean }) =>
      (!item.status || item.status === 'published') && !item.isPrototype,
    []
  );

  const filterPublicInfographics = useCallback((data: InfographicsData): InfographicsData => {
    return {
      ...data,
      summaryStats: data.summaryStats.filter((s) => s.isActive !== false && !s.isPrototype),
      padukuhanList: data.padukuhanList.filter((p) => p.isActive !== false && !p.isPrototype),
    };
  }, []);

  const refreshAuthSession = useCallback(async (): Promise<string | null> => {
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current;
    }

    const promise = (async () => {
      try {
        const res = await fetch('/api/auth/refresh', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            refreshToken: refreshTokenRef.current,
            token: authTokenRef.current,
          }),
        });
        if (!res.ok) {
          authTokenRef.current = null;
          refreshTokenRef.current = null;
          setAuthToken(null);
          setAuthUser(null);
          setAdminUsers([]);
          return null;
        }
        const json = (await res.json()) as {
          token?: string;
          refreshToken?: string;
          user?: AdminUser;
        };
        if (!json.token) {
          return null;
        }
        authTokenRef.current = json.token;
        if (json.refreshToken) {
          refreshTokenRef.current = json.refreshToken;
        }
        setAuthToken(json.token);
        if (json.user) {
          setAuthUser(json.user);
        }
        return json.token;
      } catch {
        return null;
      } finally {
        refreshPromiseRef.current = null;
      }
    })();

    refreshPromiseRef.current = promise;
    return promise;
  }, []);

  const executeAuthed = useCallback(
    async <T,>(fn: (token: string) => Promise<T>, tokenOverride?: string): Promise<T> => {
      const activeToken = tokenOverride ?? authTokenRef.current;
      if (!activeToken) {
        throw new Error('Sesi admin tidak aktif. Silakan masuk kembali.');
      }
      try {
        return await fn(activeToken);
      } catch (err) {
        const isUnauthorized =
          (err instanceof ApiError || err instanceof MediaApiError) && err.status === 401;
        if (!isUnauthorized) {
          throw err;
        }
        const refreshedToken = await refreshAuthSession();
        if (!refreshedToken) {
          throw new Error('Sesi admin telah berakhir. Silakan masuk kembali untuk melanjutkan.');
        }
        return fn(refreshedToken);
      }
    },
    [refreshAuthSession]
  );

  const refreshPublic = useCallback(async (force = false) => {
    const now = Date.now();
    if (!force && now - lastPublicFetchRef.current < 500) return;
    lastPublicFetchRef.current = now;
    const seq = ++publicSeqRef.current;
    try {
      const db = await villageRepository.fetchPublicDatabase();
      if (seq !== publicSeqRef.current) return;
      setPublicData(normalizeVillageDatabase(db));
      setPublicError(null);
    } catch (err) {
      if (seq !== publicSeqRef.current) return;
      setPublicError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data portal kalurahan dari database.'
      );
    } finally {
      if (seq === publicSeqRef.current) {
        setLoadingPublic(false);
      }
    }
  }, []);

  const refreshAdmin = useCallback(
    async (tokenOverride?: string) => {
      const seq = ++adminSeqRef.current;
      const db = await executeAuthed(
        (token) => villageRepository.fetchAdminDatabase(token),
        tokenOverride
      );
      if (seq !== adminSeqRef.current) return;
      setAdminData(normalizeVillageDatabase(db));
    },
    [executeAuthed]
  );

  const refreshAdminUsers = useCallback(
    async (tokenOverride?: string) => {
      const users = await executeAuthed(
        (token) => villageRepository.fetchAdminUsers(token),
        tokenOverride
      );
      setAdminUsers(users);
    },
    [executeAuthed]
  );

  const refreshAuthStatus = useCallback(async () => {
    try {
      const res = await fetch(`/api/auth/status?ts=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const json = (await res.json()) as AuthStatusInfo;
        setAuthStatus(json);
      }
    } catch {
      // Abaikan jika offline sementara
    }
  }, []);

  useEffect(() => {
    void refreshPublic(true);
    void refreshAuthStatus();
  }, [refreshPublic, refreshAuthStatus]);

  useEffect(() => {
    const prevPath = prevPathnameRef.current;
    prevPathnameRef.current = pathname;

    if (!pathname || pathname.startsWith('/admin')) return;
    const cameFromAdmin = Boolean(prevPath?.startsWith('/admin'));
    if (cameFromAdmin || Date.now() - lastPublicFetchRef.current > 800) {
      void refreshPublic(true);
      if (cameFromAdmin) {
        router.refresh();
      }
    }
  }, [pathname, refreshPublic, router]);

  useEffect(() => {
    const handleFocusOrVisible = () => {
      if (document.visibilityState === 'hidden') return;
      if (Date.now() - lastPublicFetchRef.current > 1200) {
        void refreshPublic(true);
      }
    };

    const handlePopState = () => {
      void refreshPublic(true);
      if (authToken) {
        void refreshAdmin();
      }
      router.refresh();
    };

    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        void refreshPublic(true);
        if (authToken) {
          void refreshAdmin();
        }
        router.refresh();
      }
    };

    const handleStoragePing = (e: StorageEvent) => {
      if (e.key === 'monggol:cms-sync') {
        void refreshPublic(true);
        router.refresh();
      }
    };

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel('monggol-cms-sync');
      syncChannelRef.current = channel;
      channel.onmessage = () => {
        void refreshPublic(true);
        router.refresh();
      };
    }

    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('storage', handleStoragePing);
    return () => {
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('storage', handleStoragePing);
      channel?.close();
      syncChannelRef.current = null;
    };
  }, [authToken, refreshAdmin, refreshPublic, router]);

  const bootstrapAdmin = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      bootstrapToken?: string;
    }) => {
      const { bootstrapToken, ...bodyPayload } = payload;
      const res = await fetch('/api/auth/bootstrap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(bootstrapToken?.trim() ? { 'x-bootstrap-token': bootstrapToken.trim() } : {}),
        },
        body: JSON.stringify(bodyPayload),
      });
      const json = (await res.json()) as {
        token?: string;
        refreshToken?: string;
        user?: AdminUser;
        error?: string;
      };
      if (!res.ok || !json.user) {
        throw new Error(json.error || 'Gagal mengaktifkan akun admin.');
      }
      if (json.token) {
        authTokenRef.current = json.token;
        refreshTokenRef.current = json.refreshToken || null;
        setAuthToken(json.token);
        setAuthUser(json.user);
        await refreshAuthStatus();
        await Promise.all([refreshAdmin(json.token), refreshAdminUsers(json.token)]);
      } else {
        await refreshAuthStatus();
      }
    },
    [refreshAdmin, refreshAdminUsers, refreshAuthStatus]
  );

  const loginAdmin = useCallback(
    async (payload: { email: string; password: string }) => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        token?: string;
        refreshToken?: string;
        user?: AdminUser;
        error?: string;
      };
      if (!res.ok || !json.token || !json.user) {
        throw new Error(json.error || 'Email atau kata sandi salah.');
      }
      authTokenRef.current = json.token;
      refreshTokenRef.current = json.refreshToken || null;
      setAuthToken(json.token);
      setAuthUser(json.user);
      await Promise.all([refreshAdmin(json.token), refreshAdminUsers(json.token)]);
    },
    [refreshAdmin, refreshAdminUsers]
  );

  const logoutAdmin = useCallback(async () => {
    const activeToken = authTokenRef.current;
    if (activeToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${activeToken}` },
      }).catch(() => undefined);
    }
    authTokenRef.current = null;
    refreshTokenRef.current = null;
    setAuthToken(null);
    setAuthUser(null);
    setAdminUsers([]);
  }, []);

  const uploadMedia = useCallback(
    (file: File) => executeAuthed((token) => uploadImageAsset(file, token)),
    [executeAuthed]
  );

  const deleteMedia = useCallback(
    (publicId: string) => executeAuthed((token) => deleteImageAsset(publicId, token)),
    [executeAuthed]
  );

  const syncAll = useCallback(async () => {
    await Promise.all([refreshAdmin(), refreshPublic(true)]);
    try {
      syncChannelRef.current?.postMessage({ updatedAt: Date.now() });
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('monggol:cms-sync', String(Date.now()));
      }
    } catch {
      // Abaikan jika storage/broadcast tidak didukung
    }
    router.refresh();
  }, [refreshAdmin, refreshPublic, router]);

  const applyItemUpdate = useCallback(
    <T extends { id: string; status?: string; isPrototype?: boolean }>(
      key: 'officials' | 'potentials' | 'tourismSpots' | 'news' | 'umkmProducts' | 'galleryPhotos',
      saved: T,
      mode: 'create' | 'update'
    ) => {
      adminSeqRef.current += 1;
      publicSeqRef.current += 1;
      setAdminData((prev) => {
        const list = prev[key] as unknown as T[];
        const nextList =
          mode === 'create'
            ? [saved, ...list.filter((i) => i.id !== saved.id)]
            : list.map((i) => (i.id === saved.id ? saved : i));
        return { ...prev, [key]: nextList };
      });
      setPublicData((prev) => {
        const list = prev[key] as unknown as T[];
        const without = list.filter((i) => i.id !== saved.id);
        const nextList = isLiveItem(saved)
          ? mode === 'create'
            ? [saved, ...without]
            : list.some((i) => i.id === saved.id)
              ? list.map((i) => (i.id === saved.id ? saved : i))
              : [saved, ...without]
          : without;
        return { ...prev, [key]: nextList };
      });
    },
    [isLiveItem]
  );

  const applyItemDelete = useCallback(
    (
      key: 'officials' | 'potentials' | 'tourismSpots' | 'news' | 'umkmProducts' | 'galleryPhotos',
      id: string
    ) => {
      adminSeqRef.current += 1;
      publicSeqRef.current += 1;
      setAdminData((prev) => ({
        ...prev,
        [key]: (prev[key] as { id: string }[]).filter((i) => i.id !== id),
      }));
      setPublicData((prev) => ({
        ...prev,
        [key]: (prev[key] as { id: string }[]).filter((i) => i.id !== id),
      }));
    },
    []
  );

  const saveProfile = useCallback(
    async (profile: VillageProfile): Promise<VillageProfile> => {
      const saved = await executeAuthed((token) => villageRepository.saveProfile(profile, token));
      adminSeqRef.current += 1;
      publicSeqRef.current += 1;
      setAdminData((prev) => ({ ...prev, profile: normalizeVillageDatabase({ profile: saved }).profile }));
      setPublicData((prev) => ({
        ...prev,
        profile:
          saved.isPublished === false
            ? EMPTY_VILLAGE_DB.profile
            : normalizeVillageDatabase({
                profile: { ...saved, isPublished: true, internalNotes: undefined },
              }).profile,
      }));
      await syncAll();
      return saved;
    },
    [executeAuthed, syncAll]
  );

  const createOfficial = useCallback(
    async (payload: Omit<Official, 'id'>) => {
      const saved = await executeAuthed((token) => villageRepository.createOfficial(payload, token));
      applyItemUpdate('officials', saved, 'create');
      await syncAll();
    },
    [applyItemUpdate, executeAuthed, syncAll]
  );

  const updateOfficial = useCallback(
    async (id: string, payload: Partial<Official>) => {
      const saved = await executeAuthed((token) =>
        villageRepository.updateOfficial(id, payload, token)
      );
      applyItemUpdate('officials', saved, 'update');
      await syncAll();
    },
    [applyItemUpdate, executeAuthed, syncAll]
  );

  const deleteOfficial = useCallback(
    async (id: string) => {
      await executeAuthed((token) => villageRepository.deleteOfficial(id, token));
      applyItemDelete('officials', id);
      await syncAll();
    },
    [applyItemDelete, executeAuthed, syncAll]
  );

  const saveInfographics = useCallback(
    async (data: InfographicsData): Promise<InfographicsData> => {
      const saved = await executeAuthed((token) => villageRepository.saveInfographics(data, token));
      adminSeqRef.current += 1;
      publicSeqRef.current += 1;
      setAdminData((prev) => ({ ...prev, infographics: saved }));
      setPublicData((prev) => ({
        ...prev,
        infographics: filterPublicInfographics(saved),
      }));
      await syncAll();
      return saved;
    },
    [executeAuthed, filterPublicInfographics, syncAll]
  );

  const createPotential = useCallback(
    async (payload: Omit<VillagePotential, 'id'>) => {
      const saved = await executeAuthed((token) =>
        villageRepository.createPotential(payload, token)
      );
      applyItemUpdate('potentials', saved, 'create');
      await syncAll();
    },
    [applyItemUpdate, executeAuthed, syncAll]
  );

  const updatePotential = useCallback(
    async (id: string, payload: Partial<VillagePotential>) => {
      const saved = await executeAuthed((token) =>
        villageRepository.updatePotential(id, payload, token)
      );
      applyItemUpdate('potentials', saved, 'update');
      await syncAll();
    },
    [applyItemUpdate, executeAuthed, syncAll]
  );

  const deletePotential = useCallback(
    async (id: string) => {
      await executeAuthed((token) => villageRepository.deletePotential(id, token));
      applyItemDelete('potentials', id);
      await syncAll();
    },
    [applyItemDelete, executeAuthed, syncAll]
  );

  const createTourism = useCallback(
    async (payload: Omit<TourismSpot, 'id'>) => {
      const saved = await executeAuthed((token) => villageRepository.createTourism(payload, token));
      applyItemUpdate('tourismSpots', saved, 'create');
      await syncAll();
    },
    [applyItemUpdate, executeAuthed, syncAll]
  );

  const updateTourism = useCallback(
    async (id: string, payload: Partial<TourismSpot>) => {
      const saved = await executeAuthed((token) =>
        villageRepository.updateTourism(id, payload, token)
      );
      applyItemUpdate('tourismSpots', saved, 'update');
      await syncAll();
    },
    [applyItemUpdate, executeAuthed, syncAll]
  );

  const deleteTourism = useCallback(
    async (id: string) => {
      await executeAuthed((token) => villageRepository.deleteTourism(id, token));
      applyItemDelete('tourismSpots', id);
      await syncAll();
    },
    [applyItemDelete, executeAuthed, syncAll]
  );

  const createNews = useCallback(
    async (payload: Omit<NewsArticle, 'id'>) => {
      const saved = await executeAuthed((token) => villageRepository.createNews(payload, token));
      applyItemUpdate('news', saved, 'create');
      await syncAll();
    },
    [applyItemUpdate, executeAuthed, syncAll]
  );

  const updateNews = useCallback(
    async (id: string, payload: Partial<NewsArticle>) => {
      const saved = await executeAuthed((token) => villageRepository.updateNews(id, payload, token));
      applyItemUpdate('news', saved, 'update');
      await syncAll();
    },
    [applyItemUpdate, executeAuthed, syncAll]
  );

  const deleteNews = useCallback(
    async (id: string) => {
      await executeAuthed((token) => villageRepository.deleteNews(id, token));
      applyItemDelete('news', id);
      await syncAll();
    },
    [applyItemDelete, executeAuthed, syncAll]
  );

  const createUmkm = useCallback(
    async (payload: Omit<UmkmProduct, 'id'>) => {
      const saved = await executeAuthed((token) => villageRepository.createUmkm(payload, token));
      applyItemUpdate('umkmProducts', saved, 'create');
      await syncAll();
    },
    [applyItemUpdate, executeAuthed, syncAll]
  );

  const updateUmkm = useCallback(
    async (id: string, payload: Partial<UmkmProduct>) => {
      const saved = await executeAuthed((token) => villageRepository.updateUmkm(id, payload, token));
      applyItemUpdate('umkmProducts', saved, 'update');
      await syncAll();
    },
    [applyItemUpdate, executeAuthed, syncAll]
  );

  const deleteUmkm = useCallback(
    async (id: string) => {
      await executeAuthed((token) => villageRepository.deleteUmkm(id, token));
      applyItemDelete('umkmProducts', id);
      await syncAll();
    },
    [applyItemDelete, executeAuthed, syncAll]
  );

  const createGallery = useCallback(
    async (payload: Omit<GalleryPhoto, 'id'>) => {
      const saved = await executeAuthed((token) => villageRepository.createGallery(payload, token));
      applyItemUpdate('galleryPhotos', saved, 'create');
      await syncAll();
    },
    [applyItemUpdate, executeAuthed, syncAll]
  );

  const updateGallery = useCallback(
    async (id: string, payload: Partial<GalleryPhoto>) => {
      const saved = await executeAuthed((token) =>
        villageRepository.updateGallery(id, payload, token)
      );
      applyItemUpdate('galleryPhotos', saved, 'update');
      await syncAll();
    },
    [applyItemUpdate, executeAuthed, syncAll]
  );

  const deleteGallery = useCallback(
    async (id: string) => {
      await executeAuthed((token) => villageRepository.deleteGallery(id, token));
      applyItemDelete('galleryPhotos', id);
      await syncAll();
    },
    [applyItemDelete, executeAuthed, syncAll]
  );

  const publishContent = useCallback(
    async (
      table: PublishableTable,
      id: string,
      publish: boolean,
      markNonPrototype = false
    ) => {
      const res = await executeAuthed((token) =>
        villageRepository.publishItem(table, id, publish, markNonPrototype, token)
      );
      const tableKeyMap: Record<
        PublishableTable,
        'officials' | 'potentials' | 'tourismSpots' | 'news' | 'umkmProducts' | 'galleryPhotos'
      > = {
        officials: 'officials',
        potentials: 'potentials',
        tourism_spots: 'tourismSpots',
        news_articles: 'news',
        umkm_products: 'umkmProducts',
        gallery_photos: 'galleryPhotos',
      };
      const key = tableKeyMap[table];
      const existing = (adminData[key] as { id: string }[]).find((item) => item.id === id) as
        | { id: string; status?: string; isPrototype?: boolean; publishedTimestamp?: string }
        | undefined;
      if (existing) {
        applyItemUpdate(
          key,
          {
            ...existing,
            status: res.status,
            publishedTimestamp: res.publishedTimestamp,
            isPrototype: markNonPrototype ? false : existing.isPrototype,
          },
          'update'
        );
      }
      await syncAll();
    },
    [adminData, applyItemUpdate, executeAuthed, syncAll]
  );

  const createAdminUserAccount = useCallback(
    async (payload: { email: string; fullName: string; password: string }) => {
      await executeAuthed((token) => villageRepository.createAdminUser(payload, token));
      await refreshAdminUsers();
    },
    [executeAuthed, refreshAdminUsers]
  );

  const updateAdminUserAccount = useCallback(
    async (id: string, payload: { fullName?: string; isActive?: boolean }) => {
      const updated = await executeAuthed((token) =>
        villageRepository.updateAdminUser(id, payload, token)
      );
      if (authUser && updated.id === authUser.id) {
        setAuthUser(updated);
      }
      await refreshAdminUsers();
    },
    [authUser, executeAuthed, refreshAdminUsers]
  );

  const deleteAdminUserAccount = useCallback(
    async (id: string) => {
      await executeAuthed((token) => villageRepository.deleteAdminUser(id, token));
      await refreshAdminUsers();
    },
    [executeAuthed, refreshAdminUsers]
  );

  return (
    <VillageDataContext.Provider
      value={{
        publicData,
        adminData,
        adminUsers,
        loadingPublic,
        publicError,
        authUser,
        authToken,
        authStatus,
        refreshPublic,
        refreshAdmin,
        refreshAdminUsers,
        refreshAuthStatus,
        bootstrapAdmin,
        loginAdmin,
        logoutAdmin,
        uploadMedia,
        deleteMedia,
        saveProfile,
        createOfficial,
        updateOfficial,
        deleteOfficial,
        saveInfographics,
        createPotential,
        updatePotential,
        deletePotential,
        createTourism,
        updateTourism,
        deleteTourism,
        createNews,
        updateNews,
        deleteNews,
        createUmkm,
        updateUmkm,
        deleteUmkm,
        createGallery,
        updateGallery,
        deleteGallery,
        publishContent,
        createAdminUserAccount,
        updateAdminUserAccount,
        deleteAdminUserAccount,
      }}
    >
      {children}
    </VillageDataContext.Provider>
  );
};

export function useVillageData(): VillageDataContextValue {
  const ctx = useContext(VillageDataContext);
  if (!ctx) {
    throw new Error('useVillageData harus digunakan di dalam VillageDataProvider.');
  }
  return ctx;
}
