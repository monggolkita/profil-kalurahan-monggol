export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Format berkas tidak didukung. Gunakan gambar JPG, PNG, atau WebP.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Ukuran gambar melebihi batas 2 MB. Kompres gambar terlebih dahulu.';
  }
  return null;
}

export function readFileAsDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.readAsDataURL(file);
  });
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
    throw new Error('Autentikasi admin diperlukan untuk mengunggah gambar.');
  }

  const dataUri = await readFileAsDataUri(file);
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
    throw new Error(payload.error || 'Gagal mengunggah gambar.');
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
    throw new Error(payload.error || 'Gagal menghapus media dari penyimpanan.');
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
