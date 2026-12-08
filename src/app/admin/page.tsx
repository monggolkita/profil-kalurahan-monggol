import type { Metadata } from 'next';
import { AdminPage } from '@/src/views/AdminPage';

export const metadata: Metadata = {
  title: 'CMS Admin Kalurahan',
  description: 'Dashboard pengelolaan konten Portal Kalurahan Monggol, Saptosari, Gunungkidul.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRoutePage() {
  return <AdminPage />;
}
