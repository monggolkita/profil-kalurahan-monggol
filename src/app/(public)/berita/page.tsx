import type { Metadata } from 'next';
import { BeritaPage } from '@/src/views/BeritaPage';

export const metadata: Metadata = {
  title: 'Berita & Pengumuman',
  description:
    'Liputan kegiatan warga, informasi pelayanan publik, agenda budaya, dan kabar terbaru Kalurahan Monggol.',
};

export default function BeritaRoutePage() {
  return <BeritaPage />;
}
