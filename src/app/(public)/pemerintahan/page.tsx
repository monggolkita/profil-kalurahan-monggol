import type { Metadata } from 'next';
import { PemerintahanPage } from '@/src/views/PemerintahanPage';

export const metadata: Metadata = {
  title: 'Pemerintahan Kalurahan',
  description:
    'Struktur Organisasi dan Tata Kerja (SOTK) serta profil perangkat Pemerintah Kalurahan Monggol, Saptosari, Gunungkidul.',
};

export default function PemerintahanRoutePage() {
  return <PemerintahanPage />;
}
