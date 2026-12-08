import type { Metadata } from 'next';
import { HomePage } from '@/src/views/HomePage';

export const metadata: Metadata = {
  title: 'Kalurahan Monggol — Saptosari, Gunungkidul',
  description:
    'Portal resmi Kalurahan Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul, Daerah Istimewa Yogyakarta.',
};

export default function HomeRoutePage() {
  return <HomePage />;
}
