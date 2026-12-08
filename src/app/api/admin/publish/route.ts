import { NextRequest, NextResponse } from 'next/server';
import {
  handleRouteError,
  requireAdminSession,
  revalidatePublicSite,
} from '@/src/lib/server/routeHelpers';
import {
  publishContentServer,
  type PublishableTable,
} from '@/src/lib/server/villageServerRepo';

const ALLOWED_TABLES: Set<PublishableTable> = new Set([
  'officials',
  'potentials',
  'tourism_spots',
  'news_articles',
  'umkm_products',
  'gallery_photos',
]);

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      table?: string;
      id?: string;
      publish?: boolean;
      markNonPrototype?: boolean;
    };

    const table = body.table as PublishableTable;
    if (!table || !ALLOWED_TABLES.has(table) || !body.id?.trim()) {
      return NextResponse.json(
        { error: 'Parameter tabel dan ID konten wajib diisi secara valid.' },
        { status: 400 }
      );
    }

    const result = await publishContentServer(
      table,
      body.id.trim(),
      Boolean(body.publish ?? true),
      Boolean(body.markNonPrototype ?? false),
      auth.mode,
      auth.token
    );

    revalidatePublicSite();
    return NextResponse.json(result);
  } catch (err) {
    return handleRouteError(err, 'Gagal memperbarui status publikasi konten.');
  }
}
