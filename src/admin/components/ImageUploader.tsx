'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, RefreshCw, Trash2, Upload } from 'lucide-react';
import { MediaImage } from '../../components/MediaImage';
import { useVillageData } from '../../context/VillageDataContext';
import {
  isSafeHttpUrl,
  validateImageFile,
} from '../../lib/mediaUtils';
import type { VillageImageRef } from '../../types/village';

interface ImageUploaderProps {
  label: string;
  value: VillageImageRef;
  onChange: (next: VillageImageRef) => void;
  onMediaCommitted?: (next: VillageImageRef) => void;
  onUploadingChange?: (busy: boolean) => void;
  helperText?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  label,
  value,
  onChange,
  onMediaCommitted,
  onUploadingChange,
  helperText = 'Format JPG, PNG, atau WebP. Maksimal 2 MB (otomatis disesuaikan).',
}) => {
  const { authToken, uploadMedia, deleteMedia } = useVillageData();
  const inputRef = useRef<HTMLInputElement>(null);
  const valueRef = useRef<VillageImageRef>(value);
  valueRef.current = value;

  const [uploading, setUploading] = useState(false);
  const [deletingMedia, setDeletingMedia] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [manualUrl, setManualUrl] = useState(value.url || '');
  const committedUrlRef = useRef<string>(value.url || '');

  useEffect(() => {
    const incomingUrl = value.url || '';
    setManualUrl(incomingUrl);
    if (incomingUrl) {
      committedUrlRef.current = incomingUrl;
    } else if (!value.assetKey) {
      committedUrlRef.current = '';
    }
    setError(null);
  }, [value.url, value.assetKey]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    setError(null);
    const previewUrl = URL.createObjectURL(file);
    setLocalPreview(previewUrl);
    setUploading(true);
    onUploadingChange?.(true);

    try {
      const uploaded = await uploadMedia(file);
      setManualUrl(uploaded.url);
      committedUrlRef.current = uploaded.url;
      const latest = valueRef.current;
      const nextImage: VillageImageRef = {
        ...latest,
        assetKey: undefined,
        url: uploaded.url,
        cloudinaryPublicId: uploaded.publicId,
      };
      onChange(nextImage);
      onMediaCommitted?.(nextImage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
      URL.revokeObjectURL(previewUrl);
      setLocalPreview(null);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleManualUrlChange = (raw: string) => {
    setManualUrl(raw);
    const trimmed = raw.trim();
    const latest = valueRef.current;
    if (!trimmed) {
      setError(null);
      onChange({
        ...latest,
        url: undefined,
        cloudinaryPublicId: undefined,
        assetKey: undefined,
      });
      return;
    }
    if (isSafeHttpUrl(trimmed)) {
      setError(null);
      onChange({
        ...latest,
        assetKey: undefined,
        url: trimmed,
        cloudinaryPublicId: trimmed === latest.url ? latest.cloudinaryPublicId : undefined,
      });
    }
  };

  const handleManualUrlBlur = () => {
    const trimmed = manualUrl.trim();
    const latest = valueRef.current;
    if (!trimmed) {
      const cleared: VillageImageRef = {
        ...latest,
        url: undefined,
        cloudinaryPublicId: undefined,
        assetKey: undefined,
      };
      onChange(cleared);
      setError(null);
      if (committedUrlRef.current && onMediaCommitted) {
        committedUrlRef.current = '';
        onMediaCommitted(cleared);
      }
      return;
    }
    if (!isSafeHttpUrl(trimmed)) {
      setError('Tautan gambar harus diawali https://, http://, atau /uploads/.');
      return;
    }
    setError(null);
    setManualUrl(trimmed);
    const nextImage: VillageImageRef = {
      ...latest,
      assetKey: undefined,
      url: trimmed,
      cloudinaryPublicId: trimmed === latest.url ? latest.cloudinaryPublicId : undefined,
    };
    onChange(nextImage);
    if (trimmed !== committedUrlRef.current && onMediaCommitted) {
      committedUrlRef.current = trimmed;
      onMediaCommitted(nextImage);
    }
  };

  const handleClearImage = async () => {
    setError(null);
    const latest = valueRef.current;
    if (authToken && latest.cloudinaryPublicId?.startsWith('kalurahan-monggol/')) {
      setDeletingMedia(true);
      onUploadingChange?.(true);
      try {
        await deleteMedia(latest.cloudinaryPublicId);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Gagal menghapus media dari Cloudinary, tetapi tautan lokal dibersihkan.'
        );
      } finally {
        setDeletingMedia(false);
        onUploadingChange?.(false);
      }
    }
    setManualUrl('');
    committedUrlRef.current = '';
    const clearedImage: VillageImageRef = {
      alt: latest.alt,
      artworkTheme: latest.artworkTheme || 'community',
      caption: latest.caption,
      assetKey: undefined,
      url: undefined,
      cloudinaryPublicId: undefined,
    };
    onChange(clearedImage);
    onMediaCommitted?.(clearedImage);
  };

  const hasImage = Boolean(localPreview || value.url || value.assetKey);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-sm font-semibold text-[#234B38]">{label}</label>
        <span className="text-xs text-[#777D78] text-right">{helperText}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
        <div className="sm:col-span-5 aspect-[4/3] rounded-lg overflow-hidden border border-[#252B28]/15 bg-[#F7F6F0] relative">
          {localPreview ? (
            <img
              src={localPreview}
              alt="Pratinjau unggahan"
              className="w-full h-full object-cover"
            />
          ) : hasImage ? (
            <MediaImage image={value} className="w-full h-full" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-[#777D78] p-4 text-center">
              <ImageIcon className="w-7 h-7 mb-2 opacity-60" aria-hidden="true" />
              <span className="text-xs">Belum ada foto terpilih</span>
            </div>
          )}

          {(uploading || deletingMedia) && (
            <div className="absolute inset-0 bg-[#234B38]/75 text-white flex items-center justify-center text-xs font-medium">
              {deletingMedia ? 'Menghapus media...' : 'Mengunggah gambar...'}
            </div>
          )}
        </div>

        <div className="sm:col-span-7 space-y-3">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={uploading || deletingMedia}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-xs font-semibold transition-colors disabled:opacity-60"
            >
              {hasImage ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Ganti Gambar</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Unggah Gambar</span>
                </>
              )}
            </button>

            {hasImage && (
              <button
                type="button"
                disabled={uploading || deletingMedia}
                onClick={() => void handleClearImage()}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#DC2626]/30 text-[#DC2626] hover:bg-[#DC2626]/5 text-xs font-medium transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hapus Foto</span>
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#777D78] mb-1">
              Atau tempel tautan gambar (Cloudinary / HTTPS)
            </label>
            <input
              type="text"
              value={manualUrl}
              onChange={(e) => handleManualUrlChange(e.target.value)}
              onBlur={handleManualUrlBlur}
              placeholder="https://res.cloudinary.com/..."
              className="w-full px-3 py-2 text-xs bg-white border border-[#252B28]/15 rounded-lg text-[#252B28] focus:border-[#376B4D] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#777D78] mb-1">
              Teks alternatif gambar (Alt Text aksesibilitas)
            </label>
            <input
              type="text"
              value={value.alt}
              onChange={(e) => onChange({ ...valueRef.current, alt: e.target.value })}
              placeholder="Deskripsi singkat isi foto..."
              className="w-full px-3 py-2 text-xs bg-white border border-[#252B28]/15 rounded-lg text-[#252B28] focus:border-[#376B4D] focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-[#DC2626]" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
