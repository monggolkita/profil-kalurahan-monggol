import { NextRequest, NextResponse } from 'next/server';
import {
  createSupabaseAuthedClient,
  hashPassword,
  isLocalFallbackAllowed,
  isSupabaseServerConfigured,
  readAuthRecord,
  safeEqualText,
  signSessionToken,
} from '@/src/lib/server/authServer';
import type { AdminUser } from '@/src/types/village';

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
  };

  if (!body.password) {
    return NextResponse.json({ error: 'Kata sandi wajib diisi.' }, { status: 400 });
  }

  if (isSupabaseServerConfigured()) {
    if (!body.email?.trim()) {
      return NextResponse.json({ error: 'Email admin wajib diisi.' }, { status: 400 });
    }
    const supabase = createSupabaseAuthedClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Konfigurasi Supabase belum lengkap.' }, { status: 503 });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: body.email.trim().toLowerCase(),
      password: body.password,
    });
    if (error || !data.session || !data.user) {
      const errMsg = (error?.message || '').toLowerCase();
      if (errMsg.includes('email not confirmed') || errMsg.includes('not confirmed')) {
        return NextResponse.json(
          {
            error:
              'Email admin belum terkonfirmasi di Supabase Auth. Buka Supabase Dashboard → Authentication → Users lalu konfirmasi user tersebut (atau aktifkan Auto Confirm), kemudian coba masuk kembali.',
          },
          { status: 403 }
        );
      }
      if (errMsg.includes('fetch failed') || errMsg.includes('network') || errMsg.includes('timeout')) {
        return NextResponse.json(
          { error: 'Gagal menghubungi server autentikasi Supabase. Coba beberapa saat lagi.' },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { error: 'Email atau kata sandi tidak sesuai.' },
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

    if (adminErr) {
      const msg = (adminErr.message || '').toLowerCase();
      if (
        adminErr.code === 'PGRST205' ||
        adminErr.code === '42P01' ||
        msg.includes('schema cache') ||
        msg.includes('does not exist')
      ) {
        return NextResponse.json(
          {
            error:
              'Tabel admin_users belum tersedia di Supabase. Jalankan supabase/schema.sql di Supabase SQL Editor terlebih dahulu.',
          },
          { status: 503 }
        );
      }
    }

    if (adminErr || !adminRow) {
      return NextResponse.json(
        {
          error:
            'Akun ini belum terdaftar atau berstatus nonaktif pada daftar admin Kalurahan Monggol.',
        },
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

  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    if (!safeEqualText(body.password, envPasscode)) {
      return NextResponse.json({ error: 'Kata sandi admin tidak sesuai.' }, { status: 401 });
    }
    const user: AdminUser = {
      id: 'env-admin',
      name: 'Admin Kalurahan Monggol',
      email: body.email?.trim() || 'admin@kalurahan-monggol.id',
      role: 'admin',
      isActive: true,
    };
    return NextResponse.json({ token: signSessionToken(user), user });
  }

  const record = readAuthRecord();
  if (!record) {
    return NextResponse.json({ error: 'Akun admin lokal belum diaktivasi.' }, { status: 403 });
  }
  if (body.email && body.email.trim().toLowerCase() !== record.email) {
    return NextResponse.json({ error: 'Email atau kata sandi tidak sesuai.' }, { status: 401 });
  }

  const computedHash = hashPassword(body.password, record.salt);
  if (!safeEqualText(computedHash, record.passwordHash)) {
    return NextResponse.json({ error: 'Email atau kata sandi tidak sesuai.' }, { status: 401 });
  }

  const user: AdminUser = {
    id: record.id,
    name: record.name,
    email: record.email,
    role: 'admin',
    isActive: true,
  };
  return NextResponse.json({ token: signSessionToken(user), user });
}
