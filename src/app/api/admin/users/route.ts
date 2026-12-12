import { NextRequest, NextResponse } from 'next/server';
import { handleRouteError, requireAdminSession } from '@/src/lib/server/routeHelpers';
import {
  createAdminUserServer,
  listAdminUsersServer,
} from '@/src/lib/server/villageServerRepo';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const users = await listAdminUsersServer(auth.mode, auth.token, auth.user);
    return NextResponse.json(users, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (err) {
    return handleRouteError(err, 'Gagal memuat daftar akun admin.');
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      fullName?: string;
      password?: string;
    };
    const created = await createAdminUserServer(body, auth.mode, auth.token);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleRouteError(err, 'Gagal menambahkan akun admin baru.');
  }
}
