import { NextResponse } from 'next/server';
import {
  createSupabaseServiceClient,
  isLocalFallbackAllowed,
  isSupabaseServerConfigured,
  readAuthRecord,
} from '@/src/lib/server/authServer';
import { isCloudinaryServerConfigured } from '@/src/lib/server/cloudinaryServer';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabaseConfigured = isSupabaseServerConfigured();
  const cloudinaryConfigured = isCloudinaryServerConfigured();
  const localFallbackAllowed = isLocalFallbackAllowed();

  if (supabaseConfigured) {
    let supabaseAdminBootstrapped: boolean | null = null;
    let supabaseSchemaReady = true;
    const serviceClient = createSupabaseServiceClient();
    if (serviceClient) {
      const { data, error: bootErr } = await serviceClient
        .from('system_bootstrap')
        .select('admin_bootstrapped')
        .eq('id', true)
        .maybeSingle();
      if (bootErr) {
        const msg = (bootErr.message || '').toLowerCase();
        if (
          bootErr.code === 'PGRST205' ||
          bootErr.code === '42P01' ||
          msg.includes('schema cache') ||
          msg.includes('does not exist')
        ) {
          supabaseSchemaReady = false;
        }
      }
      if (data) {
        supabaseAdminBootstrapped = Boolean(data.admin_bootstrapped);
      } else {
        const { count, error: adminErr } = await serviceClient
          .from('admin_users')
          .select('user_id', { count: 'exact', head: true });
        if (adminErr) {
          const msg = (adminErr.message || '').toLowerCase();
          if (
            adminErr.code === 'PGRST205' ||
            adminErr.code === '42P01' ||
            msg.includes('schema cache') ||
            msg.includes('does not exist')
          ) {
            supabaseSchemaReady = false;
          }
        }
        supabaseAdminBootstrapped = (count ?? 0) > 0;
      }
    }

    return NextResponse.json({
      hasEnvPasscode: false,
      needsBootstrap: false,
      supabaseConfigured: true,
      supabaseSchemaReady,
      supabaseAdminBootstrapped,
      cloudinaryConfigured,
      localFallbackAllowed: false,
    });
  }

  const hasEnvPasscode = Boolean(
    localFallbackAllowed &&
      process.env.ADMIN_PASSCODE &&
      process.env.ADMIN_PASSCODE.trim().length > 0
  );
  const existingAuth = localFallbackAllowed ? readAuthRecord() : null;

  return NextResponse.json({
    hasEnvPasscode,
    needsBootstrap: localFallbackAllowed && !hasEnvPasscode && !existingAuth,
    supabaseConfigured: false,
    supabaseAdminBootstrapped: null,
    cloudinaryConfigured,
    localFallbackAllowed,
  });
}
