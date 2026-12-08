import { NextResponse } from 'next/server';
import { handleRouteError } from '@/src/lib/server/routeHelpers';
import { getPublicVillageDatabase } from '@/src/lib/server/villageServerRepo';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await getPublicVillageDatabase();
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (err) {
    return handleRouteError(err, 'Gagal memuat data publik Kalurahan Monggol.');
  }
}
