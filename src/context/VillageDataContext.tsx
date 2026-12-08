'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { type PublishableTable, villageRepository } from '../services/villageRepository';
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

interface VillageDataContextValue {
  publicData: VillageDatabase;
  adminData: VillageDatabase;
  adminUsers: AdminUser[];
  loadingPublic: boolean;
  publicError: string | null;
  authUser: AdminUser | null;
  authToken: string | null;
  authStatus: AuthStatusInfo;
  refreshPublic: () => Promise<void>;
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
  saveProfile: (profile: VillageProfile) => Promise<void>;
  createOfficial: (payload: Omit<Official, 'id'>) => Promise<void>;
  updateOfficial: (id: string, payload: Partial<Official>) => Promise<void>;
  deleteOfficial: (id: string) => Promise<void>;
  saveInfographics: (data: InfographicsData) => Promise<void>;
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
  const [publicData, setPublicData] = useState<VillageDatabase>(
    initialPublicData || EMPTY_VILLAGE_DB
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
  const prevPathnameRef = useRef<string | null>(null);
  const syncChannelRef = useRef<BroadcastChannel | null>(null);

  const refreshPublic = useCallback(async () => {
    lastPublicFetchRef.current = Date.now();
    try {
      const db = await villageRepository.fetchPublicDatabase();
      setPublicData(db);
      setPublicError(null);
    } catch (err) {
      setPublicError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data portal kalurahan dari database.'
      );
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  const refreshAdmin = useCallback(
    async (tokenOverride?: string) => {
      const activeToken = tokenOverride ?? authToken;
      if (!activeToken) return;
      const db = await villageRepository.fetchAdminDatabase(activeToken);
      setAdminData(db);
    },
    [authToken]
  );

  const refreshAdminUsers = useCallback(
    async (tokenOverride?: string) => {
      const activeToken = tokenOverride ?? authToken;
      if (!activeToken) return;
      const users = await villageRepository.fetchAdminUsers(activeToken);
      setAdminUsers(users);
    },
    [authToken]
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
    void refreshPublic();
    void refreshAuthStatus();
  }, [refreshPublic, refreshAuthStatus]);

  useEffect(() => {
    const prevPath = prevPathnameRef.current;
    prevPathnameRef.current = pathname;

    if (!pathname || pathname.startsWith('/admin')) return;
    const cameFromAdmin = Boolean(prevPath?.startsWith('/admin'));
    if (cameFromAdmin || Date.now() - lastPublicFetchRef.current > 1500) {
      void refreshPublic();
    }
  }, [pathname, refreshPublic]);

  useEffect(() => {
    const handleFocusOrVisible = () => {
      if (document.visibilityState === 'hidden') return;
      if (Date.now() - lastPublicFetchRef.current > 1500) {
        void refreshPublic();
      }
    };

    const handleStoragePing = (e: StorageEvent) => {
      if (e.key === 'monggol:cms-sync') {
        void refreshPublic();
        router.refresh();
      }
    };

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel('monggol-cms-sync');
      syncChannelRef.current = channel;
      channel.onmessage = () => {
        void refreshPublic();
        router.refresh();
      };
    }

    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);
    window.addEventListener('storage', handleStoragePing);
    return () => {
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
      window.removeEventListener('storage', handleStoragePing);
      channel?.close();
      syncChannelRef.current = null;
    };
  }, [refreshPublic, router]);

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
      const json = (await res.json()) as { token?: string; user?: AdminUser; error?: string };
      if (!res.ok || !json.user) {
        throw new Error(json.error || 'Gagal mengaktifkan akun admin.');
      }
      if (json.token) {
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
      const json = (await res.json()) as { token?: string; user?: AdminUser; error?: string };
      if (!res.ok || !json.token || !json.user) {
        throw new Error(json.error || 'Email atau kata sandi salah.');
      }
      setAuthToken(json.token);
      setAuthUser(json.user);
      await Promise.all([refreshAdmin(json.token), refreshAdminUsers(json.token)]);
    },
    [refreshAdmin, refreshAdminUsers]
  );

  const logoutAdmin = useCallback(async () => {
    if (authToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => undefined);
    }
    setAuthToken(null);
    setAuthUser(null);
    setAdminUsers([]);
  }, [authToken]);

  const requireToken = useCallback((): string => {
    if (!authToken) {
      throw new Error('Sesi admin tidak aktif. Silakan masuk kembali.');
    }
    return authToken;
  }, [authToken]);

  const syncAll = useCallback(async () => {
    await Promise.all([refreshAdmin(), refreshPublic()]);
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

  const saveProfile = useCallback(
    async (profile: VillageProfile) => {
      await villageRepository.saveProfile(profile, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const createOfficial = useCallback(
    async (payload: Omit<Official, 'id'>) => {
      await villageRepository.createOfficial(payload, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const updateOfficial = useCallback(
    async (id: string, payload: Partial<Official>) => {
      await villageRepository.updateOfficial(id, payload, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const deleteOfficial = useCallback(
    async (id: string) => {
      await villageRepository.deleteOfficial(id, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const saveInfographics = useCallback(
    async (data: InfographicsData) => {
      await villageRepository.saveInfographics(data, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const createPotential = useCallback(
    async (payload: Omit<VillagePotential, 'id'>) => {
      await villageRepository.createPotential(payload, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const updatePotential = useCallback(
    async (id: string, payload: Partial<VillagePotential>) => {
      await villageRepository.updatePotential(id, payload, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const deletePotential = useCallback(
    async (id: string) => {
      await villageRepository.deletePotential(id, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const createTourism = useCallback(
    async (payload: Omit<TourismSpot, 'id'>) => {
      await villageRepository.createTourism(payload, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const updateTourism = useCallback(
    async (id: string, payload: Partial<TourismSpot>) => {
      await villageRepository.updateTourism(id, payload, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const deleteTourism = useCallback(
    async (id: string) => {
      await villageRepository.deleteTourism(id, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const createNews = useCallback(
    async (payload: Omit<NewsArticle, 'id'>) => {
      await villageRepository.createNews(payload, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const updateNews = useCallback(
    async (id: string, payload: Partial<NewsArticle>) => {
      await villageRepository.updateNews(id, payload, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const deleteNews = useCallback(
    async (id: string) => {
      await villageRepository.deleteNews(id, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const createUmkm = useCallback(
    async (payload: Omit<UmkmProduct, 'id'>) => {
      await villageRepository.createUmkm(payload, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const updateUmkm = useCallback(
    async (id: string, payload: Partial<UmkmProduct>) => {
      await villageRepository.updateUmkm(id, payload, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const deleteUmkm = useCallback(
    async (id: string) => {
      await villageRepository.deleteUmkm(id, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const createGallery = useCallback(
    async (payload: Omit<GalleryPhoto, 'id'>) => {
      await villageRepository.createGallery(payload, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const updateGallery = useCallback(
    async (id: string, payload: Partial<GalleryPhoto>) => {
      await villageRepository.updateGallery(id, payload, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const deleteGallery = useCallback(
    async (id: string) => {
      await villageRepository.deleteGallery(id, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const publishContent = useCallback(
    async (
      table: PublishableTable,
      id: string,
      publish: boolean,
      markNonPrototype = false
    ) => {
      await villageRepository.publishItem(table, id, publish, markNonPrototype, requireToken());
      await syncAll();
    },
    [requireToken, syncAll]
  );

  const createAdminUserAccount = useCallback(
    async (payload: { email: string; fullName: string; password: string }) => {
      await villageRepository.createAdminUser(payload, requireToken());
      await refreshAdminUsers();
    },
    [refreshAdminUsers, requireToken]
  );

  const updateAdminUserAccount = useCallback(
    async (id: string, payload: { fullName?: string; isActive?: boolean }) => {
      const updated = await villageRepository.updateAdminUser(id, payload, requireToken());
      if (authUser && updated.id === authUser.id) {
        setAuthUser(updated);
      }
      await refreshAdminUsers();
    },
    [authUser, refreshAdminUsers, requireToken]
  );

  const deleteAdminUserAccount = useCallback(
    async (id: string) => {
      await villageRepository.deleteAdminUser(id, requireToken());
      await refreshAdminUsers();
    },
    [refreshAdminUsers, requireToken]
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
