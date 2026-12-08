'use client';

import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GalleryPhoto } from '../types/village';
import { MediaImage } from './MediaImage';

interface LightboxModalProps {
  photos: GalleryPhoto[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  photos,
  activeIndex,
  onClose,
  onChangeIndex,
}) => {
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % photos.length);
      if (e.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, photos.length, onClose, onChangeIndex]);

  if (activeIndex === null || !photos[activeIndex]) return null;

  const photo = photos[activeIndex];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1B221E]/92 flex flex-col justify-between p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau foto: ${photo.title}`}
      onClick={onClose}
    >
      <div className="flex items-center justify-between text-[#F7F6F0]" onClick={(e) => e.stopPropagation()}>
        <div className="text-xs sm:text-sm text-[#A8BEA5] tabular-nums">
          {activeIndex + 1} / {photos.length} · {photo.category}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2.5 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#F7F6F0] hover:bg-white/10 transition-colors"
          aria-label="Tutup galeri"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div
        className="relative flex-1 flex items-center justify-center max-w-5xl w-full mx-auto my-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onChangeIndex((activeIndex - 1 + photos.length) % photos.length)}
          className="hidden sm:inline-flex p-3 min-w-[44px] min-h-[44px] items-center justify-center rounded-lg bg-[#252B28]/70 text-white hover:bg-[#234B38] transition-colors mr-4 shrink-0"
          aria-label="Foto sebelumnya"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="w-full max-h-[70vh] aspect-[16/10] rounded-lg overflow-hidden bg-[#252B28]">
          <MediaImage image={photo.image} className="w-full h-full" imgClassName="object-contain bg-[#1B221E]" />
        </div>

        <button
          type="button"
          onClick={() => onChangeIndex((activeIndex + 1) % photos.length)}
          className="hidden sm:inline-flex p-3 min-w-[44px] min-h-[44px] items-center justify-center rounded-lg bg-[#252B28]/70 text-white hover:bg-[#234B38] transition-colors ml-4 shrink-0"
          aria-label="Foto berikutnya"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div
        className="max-w-3xl w-full mx-auto text-center text-[#F7F6F0] pb-2"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-base sm:text-lg font-semibold">{photo.title}</h3>
        <p className="text-sm text-[#A8BEA5] mt-1">{photo.caption}</p>
        <p className="text-xs text-[#A8BEA5]/75 mt-1">
          {photo.dateLabel} · {photo.photographerPlaceholder}
        </p>
        <div className="flex sm:hidden justify-center gap-4 mt-4">
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex - 1 + photos.length) % photos.length)}
            className="px-4 py-2 text-sm rounded-lg bg-white/10 text-white min-h-[44px]"
          >
            Sebelumnya
          </button>
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex + 1) % photos.length)}
            className="px-4 py-2 text-sm rounded-lg bg-white/10 text-white min-h-[44px]"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>
  );
};
