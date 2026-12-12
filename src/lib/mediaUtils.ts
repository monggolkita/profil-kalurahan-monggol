export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB server & Cloudinary cap
export const MAX_RAW_INPUT_BYTES = 15 * 1024 * 1024; // 15 MB pre-compression limit

export const SAFE_UPLOAD_TARGET_BYTES = 1400 * 1024; // ~1.4 MB raw binary so base64 JSON stays < 2 MB

export class MediaApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'MediaApiError';
    this.status = status;
  }
}

function hasAllowedImageExtension(fileName: string): boolean {
  return /\.(jpe?g|png|webp)$/i.test(fileName.trim());
}

export function validateImageFile(file: File): string | null {
  const mime = file.type.toLowerCase();
  const typeAllowed = mime
    ? ALLOWED_IMAGE_TYPES.includes(mime)
    : hasAllowedImageExtension(file.name);
  if (!typeAllowed) {
    return 'Format berkas tidak didukung. Gunakan gambar JPG, PNG, atau WebP.';
  }
  if (file.size > MAX_RAW_INPUT_BYTES) {
    return 'Ukuran gambar terlalu besar (maksimal 15 MB).';
  }
  return null;
}

export function readFileAsDataUri(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.readAsDataURL(file);
  });
}

function estimateDataUriBytes(dataUri: string): number {
  const commaIdx = dataUri.indexOf(',');
  if (commaIdx === -1) return dataUri.length;
  const base64 = dataUri.slice(commaIdx + 1);
  return Math.floor((base64.length * 3) / 4);
}

async function compressImageToLimit(file: File): Promise<string> {
  const rawUri = await readFileAsDataUri(file);
  const rawMimeAllowed = /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(rawUri);
  if (
    rawMimeAllowed &&
    file.size <= SAFE_UPLOAD_TARGET_BYTES &&
    estimateDataUriBytes(rawUri) <= SAFE_UPLOAD_TARGET_BYTES
  ) {
    return rawUri;
  }

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error('Ukuran gambar melebihi batas 2 MB. Kompres gambar terlebih dahulu.');
    }
    return rawUri;
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const imageEl = new Image();
    imageEl.onload = () => resolve(imageEl);
    imageEl.onerror = () => reject(new Error('Gagal memproses berkas gambar.'));
    imageEl.src = rawUri;
  });

  const mimeCandidates: ('image/webp' | 'image/jpeg')[] =
    file.type === 'image/png' ? ['image/webp', 'image/jpeg'] : ['image/jpeg'];
  const maxDimension = 1920;
  let scale = Math.min(1, maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error('Ukuran gambar melebihi batas 2 MB. Kompres gambar terlebih dahulu.');
    }
    return rawUri;
  }

  const qualities = [0.86, 0.76, 0.66, 0.54];
  for (let pass = 0; pass < 4; pass++) {
    const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
    canvas.width = width;
    canvas.height = height;

    for (const targetMime of mimeCandidates) {
      ctx.clearRect(0, 0, width, height);
      if (targetMime === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(img, 0, 0, width, height);

      for (const quality of qualities) {
        const candidate = canvas.toDataURL(targetMime, quality);
        if (
          candidate.startsWith(`data:${targetMime}`) &&
          estimateDataUriBytes(candidate) <= SAFE_UPLOAD_TARGET_BYTES
        ) {
          return candidate;
        }
      }
    }
    scale *= 0.75;
  }

  throw new Error('Ukuran gambar masih melebihi batas 2 MB setelah kompresi. Gunakan gambar lebih kecil.');
}

/**
 * Seluruh unggahan gambar wajib melewati endpoint server terautentikasi
 * agar verifikasi admin JWT, validasi magic-bytes berkas, dan signed upload
 * Cloudinary berjalan di server (API Secret tidak pernah ke browser).
 */
export async function uploadImageAsset(
  file: File,
  authToken?: string | null
): Promise<{ url: string; publicId?: string; provider: string }> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  if (!authToken) {
    throw new MediaApiError('Autentikasi admin diperlukan untuk mengunggah gambar.', 401);
  }

  const dataUri = await compressImageToLimit(file);
  const res = await fetch('/api/admin/media/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({ dataUri }),
  });

  const payload = (await res.json().catch(() => ({}))) as {
    url?: string;
    publicId?: string;
    provider?: string;
    error?: string;
  };
  if (!res.ok || !payload.url) {
    throw new MediaApiError(payload.error || 'Gagal mengunggah gambar.', res.status || 500);
  }
  return {
    url: payload.url,
    publicId: payload.publicId,
    provider: payload.provider || 'cloudinary',
  };
}

export async function deleteImageAsset(publicId: string, authToken: string): Promise<void> {
  if (!publicId.trim()) return;
  const res = await fetch('/api/admin/media/delete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({ publicId }),
  });
  if (!res.ok) {
    const payload = (await res.json().catch(() => ({}))) as { error?: string };
    throw new MediaApiError(
      payload.error || 'Gagal menghapus media dari penyimpanan.',
      res.status || 500
    );
  }
}

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

export function isSafeHttpUrl(raw?: string): boolean {
  if (!raw || !raw.trim()) return true;
  if (
    raw.startsWith('/api/uploads/') ||
    raw.startsWith('/uploads/') ||
    raw.startsWith('/images/')
  ) {
    return true;
  }
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatPublishedDate(
  publishedTimestamp?: string | null,
  fallbackText?: string | null
): string {
  if (publishedTimestamp) {
    const parsed = new Date(publishedTimestamp);
    if (!Number.isNaN(parsed.getTime())) {
      return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
      }).format(parsed);
    }
  }
  return fallbackText?.trim() || 'Belum diterbitkan';
}
