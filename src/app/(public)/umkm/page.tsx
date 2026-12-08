import type { Metadata } from 'next';
import { UmkmPage } from '@/src/views/UmkmPage';

export const metadata: Metadata = {
  title: 'UMKM & Produk Lokal',
  description:
    'Direktori produk UMKM, pangan olahan, wastra batik, dan kerajinan karya masyarakat Kalurahan Monggol.',
};

export default function UmkmRoutePage() {
  return <UmkmPage />;
}
