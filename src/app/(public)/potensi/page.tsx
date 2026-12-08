import type { Metadata } from 'next';
import { PotensiPage } from '@/src/views/PotensiPage';

export const metadata: Metadata = {
  title: 'Potensi Kalurahan',
  description:
    'Pemetaan potensi pertanian, peternakan, ekonomi kreatif, lingkungan, dan masyarakat Kalurahan Monggol.',
};

export default function PotensiRoutePage() {
  return <PotensiPage />;
}
