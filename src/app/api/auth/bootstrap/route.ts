import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  createSupabaseAuthedClient,
  createSupabaseServiceClient,
  hashPassword,
  isLocalFallbackAllowed,
  isSupabaseServerConfigured,
  readAuthRecord,
  safeEqualText,
  signSessionToken,
  writeAuthRecord,
  type StoredAuthRecord,
} from '@/src/lib/server/authServer';
import type { AdminUser } from '@/src/types/village';

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    fullName?: string;
    email?: string;
    password?: string;
  };

  const fullName = (body.fullName || body.name || '').trim().slice(0, 80);
  const email = (body.email || '').trim().toLowerCase().slice(0, 120);
  const password = body.password || '';

  if (isSupabaseServerConfigured()) {
    const expectedBootstrapToken = process.env.ADMIN_BOOTSTRAP_TOKEN?.trim();
    if (!expectedBootstrapToken) {
      return NextResponse.json(
        {
          error:
            'Token bootstrap server (ADMIN_BOOTSTRAP_TOKEN) belum dikonfigurasi pada environment.',
        },
        { status: 503 }
      );
    }

    const providedToken = request.headers.get('x-bootstrap-token')?.trim() || '';
    if (!providedToken || !safeEqualText(providedToken, expectedBootstrapToken)) {
      return NextResponse.json(
        { error: 'Token bootstrap tidak valid atau tidak disertakan.' },
        { status: 403 }
      );
    }

    const serviceClient = createSupabaseServiceClient();
    if (!serviceClient) {
      return NextResponse.json(
        { error: 'Konfigurasi Supabase Service Role Key belum tersedia di server.' },
        { status: 503 }
      );
    }

    if (!fullName || !email || !email.includes('@') || password.length < 12) {
      return NextResponse.json(
        {
          error:
            'Nama lengkap, email valid, dan kata sandi minimal 12 karakter wajib diisi.',
        },
        { status: 400 }
      );
    }

    // Pre-check kondisi bootstrap sebelum membuat user Auth
    const [bootCheck, adminCheck] = await Promise.all([
      serviceClient
        .from('system_bootstrap')
        .select('admin_bootstrapped')
        .eq('id', true)
        .maybeSingle(),
      serviceClient.from('admin_users').select('user_id', { count: 'exact', head: true }),
    ]);

    if (bootCheck.error || adminCheck.error) {
      const firstErr = bootCheck.error || adminCheck.error;
      const msg = (firstErr?.message || '').toLowerCase();
      if (
        firstErr?.code === 'PGRST205' ||
        firstErr?.code === '42P01' ||
        msg.includes('schema cache') ||
        msg.includes('does not exist')
      ) {
        return NextResponse.json(
          {
            error:
              'Tabel Supabase belum tersedia. Jalankan supabase/schema.sql di Supabase SQL Editor terlebih dahulu.',
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { error: 'Gagal memeriksa status bootstrap database Supabase.' },
        { status: 503 }
      );
    }

    if (bootCheck.data?.admin_bootstrapped || (adminCheck.count ?? 0) > 0) {
      return NextResponse.json(
        { error: 'Bootstrap admin awal sudah selesai. Tambah admin melalui menu Akun Admin.' },
        { status: 409 }
      );
    }

    const { data: createdAuth, error: authErr } = await serviceClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, name: fullName },
    });

    if (authErr || !createdAuth.user) {
      const msg = (authErr?.message || '').toLowerCase();
      if (msg.includes('already') || msg.includes('exists')) {
        return NextResponse.json(
          { error: 'Email tersebut sudah terdaftar pada Supabase Auth.' },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: 'Gagal membuat akun Supabase Auth untuk admin pertama.' },
        { status: 400 }
      );
    }

    const newUserId = createdAuth.user.id;
    const { data: rpcData, error: rpcErr } = await serviceClient.rpc('bootstrap_first_admin', {
      p_user_id: newUserId,
      p_email: email,
      p_full_name: fullName,
    });

    if (rpcErr) {
      // Verifikasi ulang kondisi sebenarnya di admin_users sebelum rollback deleteUser
      const { data: verifyRow } = await serviceClient
        .from('admin_users')
        .select('user_id')
        .eq('user_id', newUserId)
        .maybeSingle();

      if (!verifyRow) {
        const { error: deleteErr } = await serviceClient.auth.admin.deleteUser(newUserId);
        if (deleteErr) {
          console.error('[Bootstrap Rollback Error]', deleteErr.message);
        }
      } else {
        // RPC sempat berkomitmen meski koneksi terputus
        return NextResponse.json(
          {
            ok: true,
            user: {
              id: newUserId,
              email,
              name: fullName,
              role: 'admin',
              isActive: true,
            } satisfies AdminUser,
          },
          { status: 201 }
        );
      }

      const raw = rpcErr.message || '';
      if (
        raw.includes('BOOTSTRAP_ALREADY_COMPLETED') ||
        raw.includes('ADMIN_ALREADY_EXISTS')
      ) {
        return NextResponse.json(
          { error: 'Bootstrap admin awal sudah pernah dilakukan.' },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: 'Gagal menyelesaikan registrasi admin pertama pada database.' },
        { status: 400 }
      );
    }

    const bootstrapped = (rpcData || {}) as {
      user_id?: string;
      email?: string;
      full_name?: string;
    };

    const user: AdminUser = {
      id: bootstrapped.user_id || newUserId,
      email: bootstrapped.email || email,
      name: bootstrapped.full_name || fullName,
      role: 'admin',
      isActive: true,
    };

    const authedClient = createSupabaseAuthedClient();
    const { data: sessionData } = authedClient
      ? await authedClient.auth.signInWithPassword({ email, password })
      : { data: null };

    return NextResponse.json(
      {
        ok: true,
        token: sessionData?.session?.access_token,
        refreshToken: sessionData?.session?.refresh_token,
        user,
      },
      { status: 201 }
    );
  }

  if (!isLocalFallbackAllowed()) {
    return NextResponse.json(
      { error: 'Bootstrap lokal tidak diaktifkan pada lingkungan ini.' },
      { status: 403 }
    );
  }

  const hasEnvPasscode = Boolean(
    process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0
  );
  if (hasEnvPasscode || readAuthRecord()) {
    return NextResponse.json({ error: 'Akun admin awal sudah terdaftar.' }, { status: 409 });
  }

  if (!fullName || !email || !email.includes('@') || password.length < 12) {
    return NextResponse.json(
      {
        error:
          'Nama lengkap, email valid, dan kata sandi minimal 12 karakter wajib diisi.',
      },
      { status: 400 }
    );
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);
  const record: StoredAuthRecord = {
    id: crypto.randomUUID(),
    name: fullName,
    email,
    role: 'admin',
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  writeAuthRecord(record);

  const user: AdminUser = {
    id: record.id,
    name: record.name,
    email: record.email,
    role: 'admin',
    isActive: true,
  };
  const token = signSessionToken(user);
  return NextResponse.json({ token, user }, { status: 201 });
}
