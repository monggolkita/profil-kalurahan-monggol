import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ensureStorageDirs, UPLOADS_DIR } from './dbStore';

const CLOUDINARY_FOLDER = 'kalurahan-monggol';

export function isCloudinaryServerConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

export function isCloudinaryAnyConfigured(): boolean {
  return (
    isCloudinaryServerConfigured() ||
    Boolean(
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() &&
        process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET?.trim()
    )
  );
}

export function detectImageType(buffer: Buffer): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: '.png', mime: 'image/png' };
  }
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: '.webp', mime: 'image/webp' };
  }
  return null;
}

export function isValidPortalCloudinaryPublicId(publicId: string): boolean {
  return /^kalurahan-monggol\/[a-zA-Z0-9_-]{3,120}$/.test(publicId.trim());
}

export async function uploadToCloudinaryServer(
  base64DataUri: string,
  folder = CLOUDINARY_FOLDER
): Promise<{ url: string; publicId: string }> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME!.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY!.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET!.trim();
  const timestamp = Math.floor(Date.now() / 1000);

  const paramString = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(paramString).digest('hex');

  const form = new FormData();
  form.append('file', base64DataUri);
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('signature', signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(30_000),
  });

  if (!response.ok) {
    const errJson = (await response.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    const detail = errJson.error?.message?.trim();
    throw new Error(
      detail ? `Gagal mengunggah gambar ke Cloudinary: ${detail}` : 'Gagal mengunggah gambar ke Cloudinary.'
    );
  }
  const result = (await response.json()) as { secure_url?: string; public_id?: string };
  if (!result.secure_url || !result.public_id) {
    throw new Error('Respons Cloudinary tidak lengkap.');
  }
  return { url: result.secure_url, publicId: result.public_id };
}

export async function deleteFromCloudinaryServer(publicId: string): Promise<void> {
  const cleanId = publicId.trim();
  if (!isValidPortalCloudinaryPublicId(cleanId)) {
    throw new Error('Public ID media tidak valid untuk folder Kalurahan Monggol.');
  }
  if (!isCloudinaryServerConfigured()) {
    throw new Error('Konfigurasi Cloudinary server belum lengkap untuk penghapusan media.');
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME!.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY!.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET!.trim();
  const timestamp = Math.floor(Date.now() / 1000);

  // Cloudinary destroy signature requires alphabetical keys: public_id & timestamp
  const paramString = `public_id=${cleanId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(paramString).digest('hex');

  const form = new FormData();
  form.append('public_id', cleanId);
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('signature', signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
    method: 'POST',
    body: form,
  });

  if (!response.ok) {
    throw new Error('Gagal menghapus media dari Cloudinary.');
  }
}

export function saveLocalUpload(buffer: Buffer, ext: string): string {
  ensureStorageDirs();
  const filename = `${crypto.randomUUID()}${ext}`;
  const destination = path.resolve(UPLOADS_DIR, filename);
  if (!destination.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Lokasi penyimpanan tidak valid.');
  }
  fs.writeFileSync(destination, buffer);
  return `/api/uploads/${filename}`;
}
