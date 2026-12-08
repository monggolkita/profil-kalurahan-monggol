import { NextRequest, NextResponse } from 'next/server';
import { handleRouteError, requireAdminSession } from '@/src/lib/server/routeHelpers';
import {
  deleteAdminUserServer,
  updateAdminUserServer,
} from '@/src/lib/server/villageServerRepo';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as {
      fullName?: string;
      isActive?: boolean;
    };
    const updated = await updateAdminUserServer(id, body, auth.mode, auth.token);
    return NextResponse.json(updated);
  } catch (err) {
    return handleRouteError(err, 'Gagal memperbarui akun admin.');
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
    await deleteAdminUserServer(id, auth.user.id, auth.mode, auth.token);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, 'Gagal menghapus akun admin.');
  }
}
