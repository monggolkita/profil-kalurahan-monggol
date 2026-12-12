import { NextRequest, NextResponse } from 'next/server';
import {
  createSupabaseAuthedClient,
  isLocalFallbackAllowed,
  isSupabaseServerConfigured,
  signSessionToken,
  verifySessionToken,
} from '@/src/lib/server/authServer';
import type { AdminUser } from '@/src/types/village';

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as {
    refreshToken?: string;
    token?: string;
  };

  if (isSupabaseServerConfigured()) {
    const refreshToken = body.refreshToken?.trim();
    if (!refreshToken) {
      return NextResponse.json(
        { error: 'Sesi telah berakhir. Silakan masuk kembali.' },
        { status: 401 }
      );
    }

    const supabase = createSupabaseAuthedClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Konfigurasi Supabase belum lengkap.' }, { status: 503 });
    }

    const { data, error } = await supabase.auth.refreshSession({ refresh_token: refreshToken });
    if (error || !data.session || !data.user) {
      return NextResponse.json(
        { error: 'Sesi admin telah berakhir. Silakan masuk kembali.' },
        { status: 401 }
      );
    }

    const authedClient = createSupabaseAuthedClient(data.session.access_token);
    const { data: adminRow, error: adminErr } = authedClient
      ? await authedClient
          .from('admin_users')
          .select('user_id, email, full_name, role, is_active, created_at')
          .eq('user_id', data.user.id)
          .eq('is_active', true)
          .eq('role', 'admin')
          .maybeSingle()
      : { data: null, error: null };

    if (adminErr || !adminRow) {
      return NextResponse.json(
        { error: 'Akun admin tidak lagi aktif atau tidak memiliki akses.' },
        { status: 403 }
      );
    }

    const user: AdminUser = {
      id: String(adminRow.user_id),
      email: String(adminRow.email),
      name: String(adminRow.full_name),
      role: 'admin',
      isActive: Boolean(adminRow.is_active),
      createdAt: adminRow.created_at ? String(adminRow.created_at) : undefined,
    };

    return NextResponse.json({
      token: data.session.access_token,
      refreshToken: data.session.refresh_token,
      user,
    });
  }

  if (!isLocalFallbackAllowed()) {
    return NextResponse.json(
      { error: 'Autentikasi lokal tidak diaktifkan pada lingkungan produksi.' },
      { status: 503 }
    );
  }

  const currentToken =
    body.token?.trim() ||
    request.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() ||
    '';
  const localUser = currentToken ? verifySessionToken(currentToken) : null;
  if (!localUser) {
    return NextResponse.json(
      { error: 'Sesi admin telah berakhir. Silakan masuk kembali.' },
      { status: 401 }
    );
  }

  return NextResponse.json({
    token: signSessionToken(localUser),
    user: localUser,
  });
}
