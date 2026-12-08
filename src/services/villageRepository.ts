import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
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

function buildMinimalPublicProfile(): VillageProfile {
  return {
    id: 'kalurahan-monggol',
    name: 'Kalurahan Monggol',
    kapanewon: 'Kapanewon Saptosari',
    kabupaten: 'Kabupaten Gunungkidul',
    provinsi: 'Daerah Istimewa Yogyakarta',
    tagline: 'Portal Informasi Resmi Kalurahan Monggol',
    shortDescription:
      'Profil resmi Kalurahan Monggol sedang disiapkan oleh pengelola kalurahan melalui dashboard administrasi.',
    geographyOverview: '',
    areaOverview: '',
    historySummary: '',
    historyParagraphs: [],
    vision: '',
    missions: [],
    boundaries: [],
    officeAddressPlaceholder: 'Balai Kalurahan Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul',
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
  };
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
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Terjadi kesalahan pada server.');
  }
  return data;
}

export const villageRepository = {
  async fetchPublicDatabase(): Promise<VillageDatabase> {
    if (isSupabaseConfigured && supabase) {
      const [
        profileRes,
        officialsRes,
        statsRes,
        demoRes,
        padukuhanRes,
        potentialsRes,
        tourismRes,
        newsRes,
        umkmRes,
        galleryRes,
      ] = await Promise.all([
        supabase.from('public_village_profile').select('*').limit(1).maybeSingle(),
        supabase.from('public_officials').select('*').order('display_order', { ascending: true }),
        supabase
          .from('public_infographics_summary')
          .select('*')
          .order('display_order', { ascending: true }),
        supabase.from('public_demographics').select('*').order('display_order', { ascending: true }),
        supabase.from('public_padukuhan').select('*').order('display_order', { ascending: true }),
        supabase
          .from('public_potentials')
          .select('*')
          .order('published_timestamp', { ascending: false }),
        supabase
          .from('public_tourism_spots')
          .select('*')
          .order('published_timestamp', { ascending: false }),
        supabase
          .from('public_news_articles')
          .select('*')
          .order('published_timestamp', { ascending: false }),
        supabase
          .from('public_umkm_products')
          .select('*')
          .order('published_timestamp', { ascending: false }),
        supabase
          .from('public_gallery_photos')
          .select('*')
          .order('published_timestamp', { ascending: false }),
      ]);

      const queryError =
        profileRes.error ||
        officialsRes.error ||
        statsRes.error ||
        demoRes.error ||
        padukuhanRes.error ||
        potentialsRes.error ||
        tourismRes.error ||
        newsRes.error ||
        umkmRes.error ||
        galleryRes.error;

      if (queryError) {
        const msg = (queryError.message || '').toLowerCase();
        if (
          queryError.code === 'PGRST205' ||
          queryError.code === '42P01' ||
          msg.includes('schema cache') ||
          msg.includes('does not exist')
        ) {
          return {
            profile: buildMinimalPublicProfile(),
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
        }
        throw new Error('Gagal memuat data portal dari database Supabase.');
      }

      const p = profileRes.data;
      const demos = (demoRes.data || []).map((d) => ({
        category: String(d.category),
        label: String(d.label),
        count: Number(d.count ?? 0),
        percentage: Number(d.percentage ?? 0),
      }));

      return {
        profile: p
          ? {
              id: String(p.id || 'kalurahan-monggol'),
              name: String(p.name || 'Kalurahan Monggol'),
              kapanewon: String(p.kapanewon || 'Kapanewon Saptosari'),
              kabupaten: String(p.kabupaten || 'Kabupaten Gunungkidul'),
              provinsi: String(p.provinsi || 'Daerah Istimewa Yogyakarta'),
              tagline: String(p.tagline || ''),
              shortDescription: String(p.short_description || ''),
              geographyOverview: String(p.geography_overview || ''),
              areaOverview: String(p.area_overview || ''),
              historySummary: String(p.history_summary || ''),
              historyParagraphs: Array.isArray(p.history_paragraphs) ? p.history_paragraphs : [],
              vision: String(p.vision || ''),
              missions: Array.isArray(p.missions) ? p.missions : [],
              boundaries: Array.isArray(p.boundaries) ? p.boundaries : [],
              officeAddressPlaceholder: String(p.office_address || ''),
              serviceHoursPlaceholder: String(p.service_hours || ''),
              contactPlaceholder: {
                phone: String(p.contact_phone || ''),
                email: String(p.contact_email || ''),
                website: String(p.contact_website || ''),
              },
              lurahWelcome: {
                namePlaceholder: String(p.lurah_name || 'Lurah Monggol'),
                position: String(p.lurah_position || 'Lurah Monggol'),
                message: String(p.lurah_message || ''),
                extendedMessage: Array.isArray(p.lurah_extended_message)
                  ? p.lurah_extended_message
                  : [],
                photo: {
                  url: p.lurah_photo_url || undefined,
                  assetKey: p.lurah_photo_url ? undefined : 'lurahPortrait',
                  alt: `Foto ${p.lurah_name || 'Lurah Monggol'}`,
                },
              },
              isPublished: true,
            }
          : buildMinimalPublicProfile(),
        officials: (officialsRes.data || []).map((o) => ({
          id: String(o.id),
          namePlaceholder: String(o.full_name || ''),
          position: String(o.position || ''),
          tier: o.tier,
          unit: String(o.unit || ''),
          dutiesSummary: String(o.duties_summary || ''),
          initials: String(o.initials || 'PK'),
          displayOrder: Number(o.display_order ?? 0),
          photo: o.photo_url ? { url: String(o.photo_url), alt: String(o.full_name) } : undefined,
          status: 'published' as PublishStatus,
          isPrototype: false,
        })),
        infographics: {
          summaryStats: (statsRes.data || []).map((s) => ({
            id: String(s.id),
            label: String(s.label),
            value: String(s.value),
            unit: String(s.unit || ''),
            note: String(s.note || ''),
          })),
          ageDistribution: demos
            .filter((d) => d.category === 'age')
            .map(({ label, count, percentage }) => ({ label, count, percentage })),
          livelihoodDistribution: demos
            .filter((d) => d.category === 'livelihood')
            .map(({ label, count, percentage }) => ({ label, count, percentage })),
          educationDistribution: demos
            .filter((d) => d.category === 'education')
            .map(({ label, count, percentage }) => ({ label, count, percentage })),
          padukuhanList: (padukuhanRes.data || []).map((pad) => ({
            id: String(pad.id),
            slug: pad.slug ? String(pad.slug) : undefined,
            namePlaceholder: String(pad.name),
            householdsEstimate: Number(pad.households_estimate ?? 0),
            populationEstimate: Number(pad.population_estimate ?? 0),
            mainFocus: String(pad.main_focus || ''),
          })),
        },
        potentials: (potentialsRes.data || []).map((pot) => ({
          id: String(pot.id),
          slug: String(pot.slug),
          category: pot.category,
          title: String(pot.title),
          shortDescription: String(pot.short_description || ''),
          fullDescription: String(pot.full_description || ''),
          highlights: Array.isArray(pot.highlights) ? pot.highlights : [],
          locationNote: String(pot.location_note || ''),
          image: {
            url: pot.image_url ? String(pot.image_url) : undefined,
            alt: String(pot.image_alt || pot.title),
          },
          status: 'published' as PublishStatus,
          publishedTimestamp: pot.published_timestamp ? String(pot.published_timestamp) : undefined,
          isPrototype: false,
        })),
        tourismSpots: (tourismRes.data || []).map((t) => ({
          id: String(t.id),
          slug: String(t.slug),
          category: t.category,
          title: String(t.title),
          locationLabel: String(t.location_label || ''),
          mapsUrl: t.maps_url ? String(t.maps_url) : undefined,
          shortDescription: String(t.short_description || ''),
          editorialNarrative: String(t.editorial_narrative || ''),
          highlights: Array.isArray(t.highlights) ? t.highlights : [],
          bestVisitTime: String(t.best_visit_time || ''),
          image: {
            url: t.image_url ? String(t.image_url) : undefined,
            alt: String(t.image_alt || t.title),
          },
          status: 'published' as PublishStatus,
          publishedTimestamp: t.published_timestamp ? String(t.published_timestamp) : undefined,
          isPrototype: false,
        })),
        news: (newsRes.data || []).map((n) => ({
          id: String(n.id),
          slug: String(n.slug),
          kind: n.kind,
          title: String(n.title),
          category: n.category,
          publishedAt: String(n.published_at || ''),
          publishedTimestamp: n.published_timestamp ? String(n.published_timestamp) : undefined,
          readTime: String(n.read_time || '3 menit baca'),
          authorPlaceholder: String(n.author_name || 'Admin Kalurahan'),
          excerpt: String(n.excerpt || ''),
          content: Array.isArray(n.content) ? n.content : [],
          status: 'published' as PublishStatus,
          featured: Boolean(n.featured),
          image: {
            url: n.image_url ? String(n.image_url) : undefined,
            alt: String(n.image_alt || n.title),
            caption: n.image_caption ? String(n.image_caption) : undefined,
          },
          isPrototype: false,
        })),
        umkmProducts: (umkmRes.data || []).map((u) => ({
          id: String(u.id),
          slug: u.slug ? String(u.slug) : undefined,
          name: String(u.name),
          businessNamePlaceholder: String(u.business_name),
          category: u.category,
          shortDescription: String(u.short_description || ''),
          story: String(u.story || ''),
          availabilityNote: String(u.availability_note || ''),
          contactInfo: u.contact_info ? String(u.contact_info) : undefined,
          locationAddress: u.location_address ? String(u.location_address) : undefined,
          padukuhanId: u.padukuhan_id ? String(u.padukuhan_id) : undefined,
          image: {
            url: u.image_url ? String(u.image_url) : undefined,
            alt: String(u.image_alt || u.name),
          },
          status: 'published' as PublishStatus,
          publishedTimestamp: u.published_timestamp ? String(u.published_timestamp) : undefined,
          isPrototype: false,
        })),
        galleryPhotos: (galleryRes.data || []).map((g) => ({
          id: String(g.id),
          slug: g.slug ? String(g.slug) : undefined,
          title: String(g.title),
          category: g.category,
          dateLabel: String(g.date_label || ''),
          caption: String(g.caption || ''),
          photographerPlaceholder: String(g.photographer || 'Admin Kalurahan'),
          aspect: g.aspect || 'wide',
          image: {
            url: g.image_url ? String(g.image_url) : undefined,
            alt: String(g.image_alt || g.title),
          },
          status: 'published' as PublishStatus,
          publishedTimestamp: g.published_timestamp ? String(g.published_timestamp) : undefined,
          isPrototype: false,
        })),
      };
    }

    return apiRequest<VillageDatabase>('/api/village/public');
  },

  async fetchAdminDatabase(token: string): Promise<VillageDatabase> {
    return apiRequest<VillageDatabase>('/api/admin/data', { method: 'GET' }, token);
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
    return apiRequest<AdminUser[]>('/api/admin/users', { method: 'GET' }, token);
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
