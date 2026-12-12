import type {
  AdminUser,
  GalleryPhoto,
  InfographicsData,
  NewsArticle,
  Official,
  PublishStatus,
  SearchResultItem,
  TourismSpot,
  UmkmProduct,
  VillageDatabase,
  VillagePotential,
  VillageProfile,
} from '../types/village';
import { formatPublishedDate } from '../lib/mediaUtils';

export type PublishableTable =
  | 'officials'
  | 'potentials'
  | 'tourism_spots'
  | 'news_articles'
  | 'umkm_products'
  | 'gallery_photos';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const res = await fetch(url, {
    cache: 'no-store',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new ApiError(errBody.error || 'Terjadi kesalahan pada server.', res.status);
  }

  let data: T;
  try {
    data = (await res.json()) as T;
  } catch {
    throw new Error('Respons data dari server tidak valid.');
  }

  if (!data || typeof data !== 'object') {
    throw new Error('Respons data dari server kosong.');
  }

  return data;
}

function assertValidDatabasePayload(db: VillageDatabase): VillageDatabase {
  if (!db || typeof db !== 'object' || !db.profile || !Array.isArray(db.news)) {
    throw new Error('Struktur data portal dari server tidak lengkap.');
  }
  return db;
}

export const villageRepository = {
  async fetchPublicDatabase(): Promise<VillageDatabase> {
    const db = await apiRequest<VillageDatabase>(`/api/village/public?ts=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
    });
    return assertValidDatabasePayload(db);
  },

  async fetchAdminDatabase(token: string): Promise<VillageDatabase> {
    const db = await apiRequest<VillageDatabase>(
      `/api/admin/data?ts=${Date.now()}`,
      { method: 'GET', cache: 'no-store' },
      token
    );
    return assertValidDatabasePayload(db);
  },

  async saveProfile(profile: VillageProfile, token: string): Promise<VillageProfile> {
    return apiRequest<VillageProfile>(
      '/api/admin/profile',
      { method: 'PUT', body: JSON.stringify(profile) },
      token
    );
  },

  async createOfficial(payload: Omit<Official, 'id'>, token: string): Promise<Official> {
    return apiRequest<Official>(
      '/api/admin/officials',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },

  async updateOfficial(id: string, payload: Partial<Official>, token: string): Promise<Official> {
    return apiRequest<Official>(
      `/api/admin/officials/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    );
  },

  async deleteOfficial(id: string, token: string): Promise<void> {
    await apiRequest(`/api/admin/officials/${id}`, { method: 'DELETE' }, token);
  },

  async saveInfographics(data: InfographicsData, token: string): Promise<InfographicsData> {
    return apiRequest<InfographicsData>(
      '/api/admin/infographics',
      { method: 'PUT', body: JSON.stringify(data) },
      token
    );
  },

  async createPotential(payload: Omit<VillagePotential, 'id'>, token: string): Promise<VillagePotential> {
    return apiRequest<VillagePotential>(
      '/api/admin/potentials',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },

  async updatePotential(
    id: string,
    payload: Partial<VillagePotential>,
    token: string
  ): Promise<VillagePotential> {
    return apiRequest<VillagePotential>(
      `/api/admin/potentials/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    );
  },

  async deletePotential(id: string, token: string): Promise<void> {
    await apiRequest(`/api/admin/potentials/${id}`, { method: 'DELETE' }, token);
  },

  async createTourism(payload: Omit<TourismSpot, 'id'>, token: string): Promise<TourismSpot> {
    return apiRequest<TourismSpot>(
      '/api/admin/tourism',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },

  async updateTourism(id: string, payload: Partial<TourismSpot>, token: string): Promise<TourismSpot> {
    return apiRequest<TourismSpot>(
      `/api/admin/tourism/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    );
  },

  async deleteTourism(id: string, token: string): Promise<void> {
    await apiRequest(`/api/admin/tourism/${id}`, { method: 'DELETE' }, token);
  },

  async createNews(payload: Omit<NewsArticle, 'id'>, token: string): Promise<NewsArticle> {
    return apiRequest<NewsArticle>(
      '/api/admin/news',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },

  async updateNews(id: string, payload: Partial<NewsArticle>, token: string): Promise<NewsArticle> {
    return apiRequest<NewsArticle>(
      `/api/admin/news/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    );
  },

  async deleteNews(id: string, token: string): Promise<void> {
    await apiRequest(`/api/admin/news/${id}`, { method: 'DELETE' }, token);
  },

  async createUmkm(payload: Omit<UmkmProduct, 'id'>, token: string): Promise<UmkmProduct> {
    return apiRequest<UmkmProduct>(
      '/api/admin/umkm',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },

  async updateUmkm(id: string, payload: Partial<UmkmProduct>, token: string): Promise<UmkmProduct> {
    return apiRequest<UmkmProduct>(
      `/api/admin/umkm/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    );
  },

  async deleteUmkm(id: string, token: string): Promise<void> {
    await apiRequest(`/api/admin/umkm/${id}`, { method: 'DELETE' }, token);
  },

  async createGallery(payload: Omit<GalleryPhoto, 'id'>, token: string): Promise<GalleryPhoto> {
    return apiRequest<GalleryPhoto>(
      '/api/admin/gallery',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },

  async updateGallery(id: string, payload: Partial<GalleryPhoto>, token: string): Promise<GalleryPhoto> {
    return apiRequest<GalleryPhoto>(
      `/api/admin/gallery/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    );
  },

  async deleteGallery(id: string, token: string): Promise<void> {
    await apiRequest(`/api/admin/gallery/${id}`, { method: 'DELETE' }, token);
  },

  async publishItem(
    table: PublishableTable,
    id: string,
    publish: boolean,
    markNonPrototype: boolean,
    token: string
  ): Promise<{ table: PublishableTable; id: string; status: PublishStatus; publishedTimestamp?: string }> {
    return apiRequest(
      '/api/admin/publish',
      {
        method: 'POST',
        body: JSON.stringify({ table, id, publish, markNonPrototype }),
      },
      token
    );
  },

  async fetchAdminUsers(token: string): Promise<AdminUser[]> {
    return apiRequest<AdminUser[]>(
      `/api/admin/users?ts=${Date.now()}`,
      { method: 'GET', cache: 'no-store' },
      token
    );
  },

  async createAdminUser(
    payload: { email: string; fullName: string; password: string },
    token: string
  ): Promise<AdminUser> {
    return apiRequest<AdminUser>(
      '/api/admin/users',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },

  async updateAdminUser(
    id: string,
    payload: { fullName?: string; isActive?: boolean },
    token: string
  ): Promise<AdminUser> {
    return apiRequest<AdminUser>(
      `/api/admin/users/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    );
  },

  async deleteAdminUser(id: string, token: string): Promise<void> {
    await apiRequest(`/api/admin/users/${id}`, { method: 'DELETE' }, token);
  },

  searchInDatabase(db: VillageDatabase, query: string): SearchResultItem[] {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const results: SearchResultItem[] = [];

    for (const article of db.news) {
      if (article.status !== 'published') continue;
      if (
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q)
      ) {
        results.push({
          id: article.id,
          type: 'Berita',
          title: article.title,
          subtitle: `${article.category} · ${formatPublishedDate(article.publishedTimestamp, article.publishedAt)}`,
          route: `/berita/${article.slug}`,
        });
      }
    }

    for (const pot of db.potentials) {
      if (
        pot.title.toLowerCase().includes(q) ||
        pot.shortDescription.toLowerCase().includes(q) ||
        pot.category.toLowerCase().includes(q)
      ) {
        results.push({
          id: pot.id,
          type: 'Potensi',
          title: pot.title,
          subtitle: pot.category,
          route: '/potensi',
        });
      }
    }

    for (const spot of db.tourismSpots) {
      if (
        spot.title.toLowerCase().includes(q) ||
        spot.shortDescription.toLowerCase().includes(q) ||
        spot.category.toLowerCase().includes(q)
      ) {
        results.push({
          id: spot.id,
          type: 'Wisata',
          title: spot.title,
          subtitle: `${spot.category} · ${spot.locationLabel}`,
          route: '/wisata',
        });
      }
    }

    for (const prod of db.umkmProducts) {
      if (
        prod.name.toLowerCase().includes(q) ||
        prod.shortDescription.toLowerCase().includes(q) ||
        prod.category.toLowerCase().includes(q)
      ) {
        results.push({
          id: prod.id,
          type: 'UMKM',
          title: prod.name,
          subtitle: `${prod.category} · ${prod.businessNamePlaceholder}`,
          route: '/umkm',
        });
      }
    }

    for (const off of db.officials) {
      if (
        off.position.toLowerCase().includes(q) ||
        off.unit.toLowerCase().includes(q) ||
        off.namePlaceholder.toLowerCase().includes(q) ||
        off.dutiesSummary.toLowerCase().includes(q)
      ) {
        results.push({
          id: off.id,
          type: 'Pemerintahan',
          title: off.position,
          subtitle: `${off.unit} · ${off.namePlaceholder}`,
          route: '/pemerintahan',
        });
      }
    }

    return results.slice(0, 12);
  },
};
