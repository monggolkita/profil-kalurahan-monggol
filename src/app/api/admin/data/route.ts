import { NextRequest, NextResponse } from 'next/server';
import { handleRouteError, requireAdminSession } from '@/src/lib/server/routeHelpers';
import { getAdminVillageDatabase } from '@/src/lib/server/villageServerRepo';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const data = await getAdminVillageDatabase(auth.mode, auth.token);
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (err) {
    return handleRouteError(err, 'Gagal memuat data CMS Kalurahan Monggol.');
  }
}
