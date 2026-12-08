import { NextRequest, NextResponse } from 'next/server';
import {
  handleRouteError,
  requireAdminSession,
  revalidatePublicSite,
} from '@/src/lib/server/routeHelpers';
import { updateProfileServer } from '@/src/lib/server/villageServerRepo';
import type { VillageProfile } from '@/src/types/village';

export async function PUT(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const payload = (await request.json()) as Partial<VillageProfile>;
    const updated = await updateProfileServer(payload, auth.mode, auth.token);
    revalidatePublicSite();
    return NextResponse.json(updated);
  } catch (err) {
    return handleRouteError(err, 'Gagal memperbarui profil kalurahan.');
  }
}
