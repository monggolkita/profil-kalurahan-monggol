import type { Metadata } from 'next';
import { GaleriPage } from '@/src/views/GaleriPage';

export const metadata: Metadata = {
  title: 'Galeri Dokumentasi',
  description:
    'Kumpulan foto dokumentasi kegiatan warga, bentang alam, tradisi budaya, dan karya lokal Kalurahan Monggol.',
};

export default function GaleriRoutePage() {
  return <GaleriPage />;
}
