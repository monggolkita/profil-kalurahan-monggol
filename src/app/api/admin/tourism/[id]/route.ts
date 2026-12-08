import { NextRequest, NextResponse } from 'next/server';
import {
  handleRouteError,
  requireAdminSession,
  revalidatePublicSite,
} from '@/src/lib/server/routeHelpers';
import { deleteTourismServer, updateTourismServer } from '@/src/lib/server/villageServerRepo';
import type { TourismSpot } from '@/src/types/village';

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as Partial<TourismSpot>;
    const updated = await updateTourismServer(id, body, auth.mode, auth.token);
    revalidatePublicSite();
    return NextResponse.json(updated);
  } catch (err) {
    return handleRouteError(err, 'Gagal memperbarui data wisata.');
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    await deleteTourismServer(id, auth.mode, auth.token);
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, 'Gagal menghapus data wisata.');
  }
}
