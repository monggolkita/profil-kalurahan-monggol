import { NextRequest, NextResponse } from 'next/server';
import {
  handleRouteError,
  requireAdminSession,
  revalidatePublicSite,
} from '@/src/lib/server/routeHelpers';
import { createPotentialServer } from '@/src/lib/server/villageServerRepo';
import type { VillagePotential } from '@/src/types/village';

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as Partial<VillagePotential>;
    const created = await createPotentialServer(body, auth.mode, auth.token);
    revalidatePublicSite();
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleRouteError(err, 'Gagal menambahkan data potensi.');
  }
}
