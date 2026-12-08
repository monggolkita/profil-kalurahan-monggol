import fs from 'node:fs';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { isLocalFallbackAllowed } from '@/src/lib/server/authServer';
import {
  deleteFromCloudinaryServer,
  isValidPortalCloudinaryPublicId,
} from '@/src/lib/server/cloudinaryServer';
import { UPLOADS_DIR } from '@/src/lib/server/dbStore';
import { handleRouteError, requireAdminSession } from '@/src/lib/server/routeHelpers';

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      publicId?: string;
      localUrl?: string;
    };

    if (body.publicId?.trim()) {
      const cleanId = body.publicId.trim();
      if (!isValidPortalCloudinaryPublicId(cleanId)) {
        return NextResponse.json(
          { error: 'Public ID media di luar ruang lingkup folder Kalurahan Monggol.' },
          { status: 400 }
        );
      }
      await deleteFromCloudinaryServer(cleanId);
      return NextResponse.json({ ok: true, deletedPublicId: cleanId });
    }

    if (body.localUrl?.startsWith('/api/uploads/') && isLocalFallbackAllowed()) {
      const filename = body.localUrl.replace('/api/uploads/', '');
      if (!/^[a-zA-Z0-9-]+\.(jpg|jpeg|png|webp)$/.test(filename)) {
        return NextResponse.json({ error: 'Nama file lokal tidak valid.' }, { status: 400 });
      }
      const target = path.resolve(UPLOADS_DIR, filename);
      if (!target.startsWith(UPLOADS_DIR + path.sep)) {
        return NextResponse.json({ error: 'Path file tidak valid.' }, { status: 400 });
      }
      if (fs.existsSync(target)) {
        fs.unlinkSync(target);
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json(
      { error: 'Target penghapusan media tidak disertakan.' },
      { status: 400 }
    );
  } catch (err) {
    return handleRouteError(err, 'Gagal menghapus media.');
  }
}
