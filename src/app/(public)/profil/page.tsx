import type { Metadata } from 'next';
import { ProfilPage } from '@/src/views/ProfilPage';

export const metadata: Metadata = {
  title: 'Profil Kalurahan',
  description:
    'Mengenal identitas wilayah, sejarah singkat, kondisi geografis, visi misi, dan peta lokasi Kalurahan Monggol, Saptosari, Gunungkidul.',
};

export default function ProfilRoutePage() {
  return <ProfilPage />;
}
