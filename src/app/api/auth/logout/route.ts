import { NextRequest, NextResponse } from 'next/server';
import { getRevokedTokens } from '@/src/lib/server/authServer';
import { requireAdminSession } from '@/src/lib/server/routeHelpers';

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;
  if (auth.mode === 'local') {
    getRevokedTokens().add(auth.token);
  }
  return NextResponse.json({ ok: true });
}
