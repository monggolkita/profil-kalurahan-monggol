import type { Metadata } from 'next';
import { InfografisPage } from '@/src/views/InfografisPage';

export const metadata: Metadata = {
  title: 'Infografis & Statistik',
  description:
    'Statistik kependudukan, komposisi usia, pendidikan, mata pencaharian, dan sebaran padukuhan di Kalurahan Monggol.',
};

export default function InfografisRoutePage() {
  return <InfografisPage />;
}
