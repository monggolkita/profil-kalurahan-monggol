/**
 * Tipe data terpusat untuk Portal & CMS Kalurahan Monggol.
 * Selaras dengan skema PostgreSQL Supabase & 10 Public Views.
 */

export type AssetKey =
  | 'heroLandscape'
  | 'lurahPortrait'
  | 'agricultureTerraces'
  | 'karstCulture'
  | 'communityGotongRoyong'
  | 'umkmCraft';

export interface VillageImageRef {
  /** Kunci aset lokal sementara atau ID publik Cloudinary */
  assetKey?: AssetKey;
  /** URL gambar (Cloudinary Secure URL atau aset lokal) */
  url?: string;
  /** Public ID Cloudinary (hanya disimpan & dikelola di CMS/database internal) */
  cloudinaryPublicId?: string;
  /** Tema ilustrasi SVG terkurasi untuk slot sekunder tanpa foto utama */
  artworkTheme?:
    | 'official'
    | 'agriculture'
    | 'livestock'
    | 'craft'
    | 'creative'
    | 'environment'
    | 'community'
    | 'tourism'
    | 'heritage'
    | 'product';
  alt: string;
  caption?: string;
}

export type PublishStatus = 'draft' | 'published';

export interface VillageProfile {
  id: string;
  name: string;
  kapanewon: string;
  kabupaten: string;
  provinsi: string;
  tagline: string;
  shortDescription: string;
  geographyOverview: string;
  areaOverview: string;
  historySummary: string;
  historyParagraphs: string[];
  vision: string;
  missions: string[];
  boundaries: {
    direction: string;
    neighbor: string;
  }[];
  officeAddressPlaceholder: string;
  serviceHoursPlaceholder: string;
  contactPlaceholder: {
    phone: string;
    email: string;
    website: string;
  };
  lurahWelcome: {
    namePlaceholder: string;
    position: string;
    message: string;
    extendedMessage: string[];
    photo: VillageImageRef;
  };
  heroPhoto?: VillageImageRef;
  areaPhoto?: VillageImageRef;
  isPublished?: boolean;
  internalNotes?: string;
}

export type OfficialTier = 'Lurah' | 'Sekretariat' | 'Pelaksana Teknis' | 'Kewilayahan';

export interface Official {
  id: string;
  namePlaceholder: string;
  position: string;
  tier: OfficialTier;
  unit: string;
  dutiesSummary: string;
  initials: string;
  photo?: VillageImageRef;
  displayOrder?: number;
  status?: PublishStatus;
  publishedTimestamp?: string;
  isPrototype: boolean;
}

export interface StatisticItem {
  id: string;
  label: string;
  value: string;
  unit: string;
  note: string;
  isActive?: boolean;
  isPrototype?: boolean;
}

export interface DemographicGroup {
  label: string;
  count: number;
  percentage: number;
}

export interface PadukuhanSummary {
  id: string;
  slug?: string;
  namePlaceholder: string;
  householdsEstimate: number;
  populationEstimate: number;
  mainFocus: string;
  isActive?: boolean;
  isPrototype?: boolean;
}

export interface InfographicsData {
  summaryStats: StatisticItem[];
  ageDistribution: DemographicGroup[];
  livelihoodDistribution: DemographicGroup[];
  educationDistribution: DemographicGroup[];
  padukuhanList: PadukuhanSummary[];
}

export type PotentialCategory =
  | 'Pertanian'
  | 'Peternakan'
  | 'UMKM'
  | 'Ekonomi Kreatif'
  | 'Lingkungan'
  | 'Potensi Masyarakat';

export interface VillagePotential {
  id: string;
  slug: string;
  category: PotentialCategory;
  title: string;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  locationNote: string;
  image: VillageImageRef;
  status?: PublishStatus;
  publishedTimestamp?: string;
  isPrototype: boolean;
}

export interface TourismSpot {
  id: string;
  slug: string;
  category: 'Wisata Alam' | 'Budaya & Tradisi' | 'Ruang Komunitas';
  title: string;
  locationLabel: string;
  mapsUrl?: string;
  shortDescription: string;
  editorialNarrative: string;
  highlights: string[];
  bestVisitTime: string;
  image: VillageImageRef;
  status?: PublishStatus;
  publishedTimestamp?: string;
  isPrototype: boolean;
}

export type NewsCategory =
  | 'Pemerintahan'
  | 'Kemasyarakatan'
  | 'Pertanian'
  | 'Budaya'
  | 'Pelayanan Publik';

export type NewsKind = 'Berita' | 'Pengumuman';

export interface NewsArticle {
  id: string;
  slug: string;
  kind: NewsKind;
  title: string;
  category: NewsCategory;
  publishedAt: string;
  publishedTimestamp?: string;
  readTime: string;
  authorPlaceholder: string;
  excerpt: string;
  content: string[];
  status: PublishStatus;
  featured?: boolean;
  image: VillageImageRef;
  isPrototype: boolean;
}

export interface UmkmProduct {
  id: string;
  slug?: string;
  name: string;
  businessNamePlaceholder: string;
  category: 'Pangan Olahan' | 'Kerajinan' | 'Wastra & Batik' | 'Hasil Bumi';
  shortDescription: string;
  story: string;
  availabilityNote: string;
  contactInfo?: string;
  locationAddress?: string;
  padukuhanId?: string;
  image: VillageImageRef;
  status?: PublishStatus;
  publishedTimestamp?: string;
  isPrototype: boolean;
}

export interface GalleryPhoto {
  id: string;
  slug?: string;
  title: string;
  category: 'Kegiatan Warga' | 'Lanskap' | 'Budaya' | 'Karya Lokal';
  dateLabel: string;
  caption: string;
  photographerPlaceholder: string;
  aspect: 'wide' | 'portrait' | 'square';
  image: VillageImageRef;
  status?: PublishStatus;
  publishedTimestamp?: string;
  isPrototype: boolean;
}

export interface VillageDatabase {
  profile: VillageProfile;
  officials: Official[];
  infographics: InfographicsData;
  potentials: VillagePotential[];
  tourismSpots: TourismSpot[];
  news: NewsArticle[];
  umkmProducts: UmkmProduct[];
  galleryPhotos: GalleryPhoto[];
}

export interface SearchResultItem {
  id: string;
  type: 'Berita' | 'Potensi' | 'Wisata' | 'UMKM' | 'Pemerintahan';
  title: string;
  subtitle: string;
  route: string;
}

export type AdminRole = 'admin';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  isActive?: boolean;
  createdAt?: string;
}
