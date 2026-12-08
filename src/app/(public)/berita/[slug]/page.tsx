import type { Metadata } from 'next';
import { getPublicVillageDatabase } from '@/src/lib/server/villageServerRepo';
import { BeritaDetailPage } from '@/src/views/BeritaDetailPage';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const decoded = decodeURIComponent(slug);
  const db = await getPublicVillageDatabase();
  const article = db.news.find((a) => a.slug === decoded);

  if (!article) {
    return {
      title: 'Artikel Tidak Ditemukan',
      description: 'Berita atau pengumuman Kalurahan Monggol tidak ditemukan.',
    };
  }

  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default async function BeritaDetailRoutePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <BeritaDetailPage slug={decodeURIComponent(slug)} />;
}
