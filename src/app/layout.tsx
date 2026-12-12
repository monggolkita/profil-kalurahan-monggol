import type { Metadata } from 'next';
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { GoogleMapsShell } from '@/src/components/GoogleMapsShell';
import { EMPTY_VILLAGE_DB, VillageDataProvider } from '@/src/context/VillageDataContext';
import { getPublicVillageDatabase } from '@/src/lib/server/villageServerRepo';
import type { VillageDatabase } from '@/src/types/village';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-fraunces',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: {
    default: 'Kalurahan Monggol — Saptosari, Gunungkidul',
    template: '%s · Kalurahan Monggol',
  },
  description:
    'Portal resmi Kalurahan Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul, Daerah Istimewa Yogyakarta. Mengenal profil wilayah, pemerintahan, potensi lokal, wisata, dan berita masyarakat.',
  icons: {
    icon: '/assets/aistudio/logo_GK_2026_warna_db54f461.png',
    apple: '/assets/aistudio/logo_GK_2026_warna_db54f461.png',
  },
  openGraph: {
    title: 'Kalurahan Monggol — Saptosari, Gunungkidul',
    description:
      'Portal resmi Kalurahan Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul, Daerah Istimewa Yogyakarta.',
    type: 'website',
    locale: 'id_ID',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kalurahan Monggol — Saptosari, Gunungkidul',
    description:
      'Portal resmi Kalurahan Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul, Daerah Istimewa Yogyakarta.',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let initialPublicData: VillageDatabase = EMPTY_VILLAGE_DB;
  let initialPublicError: string | null = null;

  try {
    initialPublicData = await getPublicVillageDatabase();
  } catch (err) {
    initialPublicError =
      err instanceof Error
        ? err.message.replace(/^DB_UNAVAILABLE:\s*/, '')
        : 'Gagal memuat data portal dari database.';
  }

  const googleMapsApiKey =
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_API_KEY ||
    '';

  return (
    <html
      lang="id"
      className={`scroll-smooth ${plusJakarta.variable} ${fraunces.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-[#F7F6F0] text-[#252B28] antialiased selection:bg-[#234B38] selection:text-white">
        <GoogleMapsShell apiKey={googleMapsApiKey}>
          <VillageDataProvider
            initialPublicData={initialPublicData}
            initialPublicError={initialPublicError}
          >
            {children}
          </VillageDataProvider>
        </GoogleMapsShell>
      </body>
    </html>
  );
}
