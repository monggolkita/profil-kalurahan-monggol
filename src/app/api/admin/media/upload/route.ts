import { NextRequest, NextResponse } from 'next/server';
import { isLocalFallbackAllowed } from '@/src/lib/server/authServer';
import {
  detectImageType,
  isCloudinaryServerConfigured,
  saveLocalUpload,
  uploadToCloudinaryServer,
} from '@/src/lib/server/cloudinaryServer';
import { requireAdminSession } from '@/src/lib/server/routeHelpers';

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as { dataUri?: string };
  const dataUri = body.dataUri;
  if (!dataUri || typeof dataUri !== 'string') {
    return NextResponse.json({ error: 'Berkas gambar tidak valid.' }, { status: 400 });
  }

  const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUri);
  if (!match) {
    return NextResponse.json(
      { error: 'Format gambar harus JPG, PNG, atau WebP.' },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 2 * 1024 * 1024) {
    return NextResponse.json({ error: 'Ukuran gambar maksimal 2 MB.' }, { status: 400 });
  }

  const detected = detectImageType(buffer);
  if (!detected) {
    return NextResponse.json(
      { error: 'Isi berkas bukan gambar JPG, PNG, atau WebP yang sah.' },
      { status: 400 }
    );
  }

  try {
    if (isCloudinaryServerConfigured()) {
      const uploaded = await uploadToCloudinaryServer(dataUri);
      return NextResponse.json(
        {
          url: uploaded.url,
          publicId: uploaded.publicId,
          provider: 'cloudinary',
        },
        { status: 201 }
      );
    }

    if (auth.mode === 'supabase' || !isLocalFallbackAllowed()) {
      return NextResponse.json(
        {
          error:
            'Konfigurasi Cloudinary server (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) diperlukan untuk mengunggah media.',
        },
        { status: 503 }
      );
    }

    const url = saveLocalUpload(buffer, detected.ext);
    return NextResponse.json(
      {
        url,
        provider: 'local-prototype',
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal mengunggah gambar.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
