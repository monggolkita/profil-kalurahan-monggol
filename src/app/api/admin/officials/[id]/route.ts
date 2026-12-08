import { NextRequest, NextResponse } from 'next/server';
import {
  handleRouteError,
  requireAdminSession,
  revalidatePublicSite,
} from '@/src/lib/server/routeHelpers';
import { deleteOfficialServer, updateOfficialServer } from '@/src/lib/server/villageServerRepo';
import type { Official } from '@/src/types/village';

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as Partial<Official>;
    const updated = await updateOfficialServer(id, body, auth.mode, auth.token);
    revalidatePublicSite();
    return NextResponse.json(updated);
  } catch (err) {
    return handleRouteError(err, 'Gagal memperbarui perangkat.');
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
    await deleteOfficialServer(id, auth.mode, auth.token);
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, 'Gagal menghapus perangkat.');
  }
}
