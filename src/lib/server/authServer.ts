import crypto from 'node:crypto';
import fs from 'node:fs';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { NextRequest } from 'next/server';
import type { AdminUser } from '@/src/types/village';
import { AUTH_FILE, ensureStorageDirs } from './dbStore';

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

interface GlobalAuthState {
  __monggolSessionSecret?: string;
  __monggolRevokedTokens?: Set<string>;
}

const g = globalThis as typeof globalThis & GlobalAuthState;

function getSessionSecret(): string {
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 32) {
    return envSecret;
  }
  if (!g.__monggolSessionSecret) {
    g.__monggolSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return g.__monggolSessionSecret;
}

export function getRevokedTokens(): Set<string> {
  if (!g.__monggolRevokedTokens) {
    g.__monggolRevokedTokens = new Set<string>();
  }
  return g.__monggolRevokedTokens;
}

export interface StoredAuthRecord {
  id: string;
  name: string;
  email: string;
  role: 'admin';
  salt: string;
  passwordHash: string;
  createdAt: string;
}

export function readAuthRecord(): StoredAuthRecord | null {
  ensureStorageDirs();
  if (!fs.existsSync(AUTH_FILE)) return null;
  try {
    const raw = fs.readFileSync(AUTH_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as StoredAuthRecord;
    return { ...parsed, role: 'admin' };
  } catch {
    return null;
  }
}

export function writeAuthRecord(record: StoredAuthRecord): void {
  ensureStorageDirs();
  fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), 'utf-8');
}

export function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

export function safeEqualText(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function signSessionToken(user: AdminUser): string {
  const payload = {
    sub: user.id,
    name: user.name,
    email: user.email,
    role: 'admin' as const,
    exp: Date.now() + TOKEN_TTL_MS,
    jti: crypto.randomUUID(),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): AdminUser | null {
  if (!token || getRevokedTokens().has(token)) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  if (!safeEqualText(sig, expectedSig)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as {
      sub: string;
      name: string;
      email: string;
      role: string;
      exp: number;
    };
    if (!payload.exp || Date.now() > payload.exp) return null;
    return {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      role: 'admin',
      isActive: true,
    };
  } catch {
    return null;
  }
}

export function isSupabaseServerConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  );
}

export function isSupabaseServiceConfigured(): boolean {
  return Boolean(
    isSupabaseServerConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

/**
 * Fallback lokal (.data/village-db.json) hanya diizinkan secara eksplisit
 * pada lingkungan non-production ketika Supabase belum dikonfigurasi.
 * Pada production atau saat Supabase aktif, fallback lokal dilarang keras.
 */
export function isLocalFallbackAllowed(): boolean {
  if (isSupabaseServerConfigured()) return false;
  if (process.env.NODE_ENV === 'production') {
    return process.env.ENABLE_LOCAL_FALLBACK === 'true';
  }
  return true;
}

/**
 * Client Supabase standar menggunakan anon/publishable key dan opsional JWT user.
 * Digunakan untuk seluruh operasi publik dan CRUD CMS agar RLS & auth.uid() berjalan.
 */
export function createSupabaseAuthedClient(accessToken?: string): SupabaseClient | null {
  if (!isSupabaseServerConfigured()) return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim();
  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    ...(accessToken
      ? {
          global: {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        }
      : {}),
  });
}

/**
 * Client service_role HANYA untuk operasi server-side khusus:
 * 1. Bootstrap admin pertama (POST /api/auth/bootstrap)
 * 2. Cek boolean status bootstrap (GET /api/auth/status)
 * 3. Operasi Auth administratif pembuatan/penghapusan user Auth oleh admin terverifikasi.
 * JANGAN digunakan untuk CRUD CMS biasa.
 */
export function createSupabaseServiceClient(): SupabaseClient | null {
  if (!isSupabaseServiceConfigured()) return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();
  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function authenticateRequest(
  request: NextRequest
): Promise<{ user: AdminUser; token: string; mode: 'supabase' | 'local' } | null> {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;

  if (isSupabaseServerConfigured()) {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) return null;

    const { data: userData, error: userErr } = await supabase.auth.getUser(token);
    if (userErr || !userData.user) {
      return null;
    }

    const { data: adminRow, error: adminErr } = await supabase
      .from('admin_users')
      .select('user_id, email, full_name, role, is_active, created_at')
      .eq('user_id', userData.user.id)
      .eq('is_active', true)
      .eq('role', 'admin')
      .maybeSingle();

    if (adminErr || !adminRow) {
      return null;
    }

    return {
      user: {
        id: adminRow.user_id,
        email: adminRow.email,
        name: adminRow.full_name,
        role: 'admin',
        isActive: adminRow.is_active,
        createdAt: adminRow.created_at,
      },
      token,
      mode: 'supabase',
    };
  }

  if (!isLocalFallbackAllowed()) {
    return null;
  }

  const localUser = verifySessionToken(token);
  if (!localUser) return null;
  return { user: localUser, token, mode: 'local' };
}
