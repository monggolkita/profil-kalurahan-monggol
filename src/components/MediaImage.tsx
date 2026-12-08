'use client';

import React, { useEffect, useState } from 'react';
import { resolveAssetUrl } from '../data/assets';
import { VillageImageRef } from '../types/village';

interface MediaImageProps {
  image: VillageImageRef;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  labelBadge?: string;
}

const ARTWORK_LABELS: Record<NonNullable<VillageImageRef['artworkTheme']>, { title: string; subtitle: string }> = {
  official: { title: 'Perangkat Kalurahan', subtitle: 'Struktur Pelayanan Publik' },
  agriculture: { title: 'Pertanian Lahan Kering', subtitle: 'Terasering & Palawija' },
  livestock: { title: 'Peternakan Rakyat', subtitle: 'Sapi Potong & Kambing' },
  craft: { title: 'Kriya Anyaman Bambu', subtitle: 'Karya Tangan Warga' },
  creative: { title: 'Wastra & Batik Lokal', subtitle: 'Motif Alam Gunungkidul' },
  environment: { title: 'Hutan Rakyat & Karst', subtitle: 'Konservasi Berkelanjutan' },
  community: { title: 'Kebersamaan Warga', subtitle: 'Tradisi Gotong Royong' },
  tourism: { title: 'Rintisan Eduwisata', subtitle: 'Alam & Budaya Saptosari' },
  heritage: { title: 'Warisan Budaya', subtitle: 'Karawitan & Adat Desa' },
  product: { title: 'Hasil Bumi Monggol', subtitle: 'Madu & Olahan Herbal' },
};

export const MediaImage: React.FC<MediaImageProps> = ({
  image,
  className = '',
  imgClassName = '',
  priority = false,
}) => {
  const [hasError, setHasError] = useState(false);
  const resolvedUrl = resolveAssetUrl(image.assetKey, image.url);

  useEffect(() => {
    setHasError(false);
  }, [resolvedUrl]);

  if (resolvedUrl && !hasError) {
    return (
      <div className={`relative overflow-hidden bg-[#EBE9DF] ${className}`}>
        <img
          src={resolvedUrl}
          alt={image.alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setHasError(true)}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      </div>
    );
  }

  const theme = image.artworkTheme || 'environment';
  const meta = ARTWORK_LABELS[theme];

  return (
    <div
      className={`relative overflow-hidden bg-[#ECEAE0] border border-[#252B28]/10 flex flex-col justify-between p-6 ${className}`}
      role="img"
      aria-label={image.alt}
    >
      {/* Pola Topografi Halus */}
      <svg
        viewBox="0 0 400 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 w-full h-full opacity-45 pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path
          d="M-20 220C50 180 120 245 200 195C280 145 340 205 420 165"
          stroke="#A8BEA5"
          strokeWidth="1.5"
        />
        <path
          d="M-20 250C65 215 140 265 215 225C290 185 350 230 420 200"
          stroke="#376B4D"
          strokeOpacity="0.35"
          strokeWidth="1.25"
        />
        <path
          d="M-20 185C75 150 155 205 235 160C315 115 365 160 420 135"
          stroke="#A8BEA5"
          strokeOpacity="0.6"
          strokeWidth="1"
        />
        <circle cx="325" cy="70" r="34" stroke="#376B4D" strokeOpacity="0.2" strokeWidth="1" />
        <circle cx="325" cy="70" r="52" stroke="#A8BEA5" strokeOpacity="0.35" strokeWidth="1" />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-[11px] font-medium tracking-wider uppercase text-[#376B4D]">
        <span>Kalurahan Monggol</span>
        <span>Dokumentasi Wilayah</span>
      </div>

      <div className="relative z-10 my-auto py-4">
        <div className="w-10 h-[1px] bg-[#376B4D]/40 mb-3" />
        <p className="font-serif text-lg font-medium text-[#234B38] leading-snug">
          {meta.title}
        </p>
        <p className="text-xs text-[#777D78] mt-1">{meta.subtitle}</p>
      </div>

      <div className="relative z-10 text-[11px] text-[#777D78]">
        Arsip dokumentasi resmi Kalurahan Monggol
      </div>
    </div>
  );
};
