import type { Metadata } from 'next';
import { WisataPage } from '@/src/views/WisataPage';

export const metadata: Metadata = {
  title: 'Wisata & Budaya',
  description:
    'Daya tarik alam perbukitan karst, pelestarian seni tradisi, dan rintisan eduwisata Kalurahan Monggol.',
};

export default function WisataRoutePage() {
  return <WisataPage />;
}
