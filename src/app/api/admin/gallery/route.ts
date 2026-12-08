import { NextRequest, NextResponse } from 'next/server';
import {
  handleRouteError,
  requireAdminSession,
  revalidatePublicSite,
} from '@/src/lib/server/routeHelpers';
import { createGalleryServer } from '@/src/lib/server/villageServerRepo';
import type { GalleryPhoto } from '@/src/types/village';

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as Partial<GalleryPhoto>;
    const created = await createGalleryServer(body, auth.mode, auth.token);
    revalidatePublicSite();
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleRouteError(err, 'Gagal menambahkan foto galeri.');
  }
}
