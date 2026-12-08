import { NextRequest, NextResponse } from 'next/server';
import { requireAdminSession } from '@/src/lib/server/routeHelpers';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;
  return NextResponse.json({ user: auth.user });
}
