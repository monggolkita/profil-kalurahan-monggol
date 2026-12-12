import { AssetKey } from '../types/village';

/**
 * Registri Aset Gambar Terpusat — Kalurahan Monggol
 *
 * PANDUAN PENGGANTIAN ASET (SERAH TERIMA ADMIN KALURAHAN):
 * 1. Saat ini seluruh gambar di bawah menggunakan aset fotografi lokal hasil kurasi prototipe.
 * 2. Setelah integrasi Cloudinary & Supabase diaktifkan, ganti nilai `url` dengan
 *    Secure URL dari Cloudinary (misal: https://res.cloudinary.com/<cloud_name>/image/upload/...).
 * 3. Pastikan rasio aspek dan teks alternatif (`alt`) tetap relevan dengan dokumentasi asli Monggol.
 */
export const VILLAGE_ASSETS: Record<
  AssetKey,
  {
    url: string;
    recommendedRatio: string;
    replacementGuide: string;
  }
> = {
  heroLandscape: {
    url: '/images/hero_monggol_landscape_1796051277975.jpg',
    recommendedRatio: '16:9 (min. 1920x1080)',
    replacementGuide: 'Ganti dengan foto udara atau panorama lanskap perbukitan dan permukiman Kalurahan Monggol.',
  },
  lurahPortrait: {
    url: '/images/lurah_welcome_portrait_1796051279448.jpg',
    recommendedRatio: '3:4 (portrait)',
    replacementGuide: 'Ganti dengan foto resmi Lurah Monggol di Balai Kalurahan atau Pendopo.',
  },
  agricultureTerraces: {
    url: '/images/profil_agriculture_terraces_1796051279416.jpg',
    recommendedRatio: '4:3 (landscape)',
    replacementGuide: 'Ganti dengan dokumentasi lahan pertanian, palawija, atau aktivitas kelompok tani di Monggol.',
  },
  karstCulture: {
    url: '/images/wisata_karst_culture_1796051280062.jpg',
    recommendedRatio: '16:9 (landscape)',
    replacementGuide: 'Ganti dengan dokumentasi kegiatan kesenian, rasulan, atau daya tarik alam/budaya setempat.',
  },
  communityGotongRoyong: {
    url: '/images/berita_community_gotongroyong_1796051280875.jpg',
    recommendedRatio: '4:3 (landscape)',
    replacementGuide: 'Ganti dengan foto dokumentasi kegiatan warga, kerja bakti, atau layanan publik kalurahan.',
  },
  umkmCraft: {
    url: '/images/umkm_local_craft_1796051280680.jpg',
    recommendedRatio: '4:3 (landscape)',
    replacementGuide: 'Ganti dengan foto produk asli pelaku UMKM dan perajin warga Kalurahan Monggol.',
  },
};

export function resolveAssetUrl(assetKey?: AssetKey, fallbackUrl?: string): string | undefined {
  const customUrl = fallbackUrl?.trim();
  if (customUrl) {
    return customUrl;
  }
  if (assetKey && VILLAGE_ASSETS[assetKey]) {
    return VILLAGE_ASSETS[assetKey].url;
  }
  return undefined;
}
