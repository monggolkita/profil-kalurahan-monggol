import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import type { AdminUser } from '@/src/types/village';
import { authenticateRequest } from './authServer';

export function revalidatePublicSite(): void {
  try {
    revalidatePath('/', 'layout');
    revalidatePath('/berita', 'layout');
    revalidatePath('/api/village/public');
  } catch {
    // Ignore when executed outside Next request lifecycle
  }
}

export async function requireAdminSession(
  request: NextRequest
): Promise<
  | { ok: true; user: AdminUser; token: string; mode: 'supabase' | 'local' }
  | { ok: false; response: NextResponse }
> {
  const session = await authenticateRequest(request);
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Autentikasi admin aktif diperlukan atau sesi telah berakhir.' },
        { status: 401 }
      ),
    };
  }
  return { ok: true, ...session };
}

export function handleRouteError(err: unknown, fallbackMessage: string): NextResponse {
  const msg = err instanceof Error ? err.message : fallbackMessage;
  if (msg.startsWith('NOT_FOUND:')) {
    return NextResponse.json({ error: msg.replace('NOT_FOUND:', '').trim() }, { status: 404 });
  }
  if (msg.startsWith('FORBIDDEN:') || msg.startsWith('FORBIDDEN_')) {
    return NextResponse.json(
      { error: 'Anda tidak memiliki izin untuk melakukan operasi ini.' },
      { status: 403 }
    );
  }
  if (msg.startsWith('DB_UNAVAILABLE:')) {
    return NextResponse.json(
      { error: msg.replace('DB_UNAVAILABLE:', '').trim() },
      { status: 503 }
    );
  }
  return NextResponse.json({ error: msg || fallbackMessage }, { status: 400 });
}
