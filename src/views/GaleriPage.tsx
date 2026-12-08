'use client';

import React, { useMemo, useState } from 'react';
import { LightboxModal } from '../components/LightboxModal';
import { MediaImage } from '../components/MediaImage';
import { PageHeader } from '../components/PageHeader';
import { useVillageData } from '../context/VillageDataContext';
import type { GalleryPhoto } from '../types/village';

const CATEGORIES: ('Semua' | GalleryPhoto['category'])[] = [
  'Semua',
  'Kegiatan Warga',
  'Lanskap',
  'Budaya',
  'Karya Lokal',
];

export const GaleriPage: React.FC = () => {
  const { publicData } = useVillageData();
  const photos = publicData.galleryPhotos;
  const [category, setCategory] = useState<'Semua' | GalleryPhoto['category']>('Semua');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filtered = useMemo(() => {
    if (category === 'Semua') return photos;
    return photos.filter((p) => p.category === category);
  }, [photos, category]);

  return (
    <div className="bg-[#F7F6F0] min-h-[70vh]">
      <PageHeader
        eyebrow="Arsip Dokumentasi Visual"
        title="Galeri Kalurahan Monggol"
        description="Kumpulan potret suasana wilayah, kegiatan kebersamaan warga, seni tradisi, serta hasil karya masyarakat Kalurahan Monggol."
        breadcrumbLabel="Galeri"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="flex flex-wrap gap-2 pb-8 border-b border-[#252B28]/10">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setLightboxIdx(null);
                }}
                className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#234B38] text-white'
                    : 'bg-white border border-[#252B28]/12 text-[#252B28] hover:border-[#376B4D]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 bg-white border border-[#252B28]/10 rounded-xl p-10 text-center text-sm text-[#777D78]">
            Belum ada foto dokumentasi yang dipublikasikan pada kategori ini.
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIdx(index)}
                className="group text-left bg-white border border-[#252B28]/10 rounded-xl overflow-hidden flex flex-col focus-visible:ring-2 focus-visible:ring-[#376B4D]"
                aria-label={`Buka foto ${photo.title}`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <MediaImage
                    image={photo.image}
                    className="w-full h-full"
                    imgClassName="group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-5">
                  <div className="text-xs font-semibold text-[#376B4D]">
                    {photo.category} · {photo.dateLabel}
                  </div>
                  <h2 className="text-base font-bold text-[#234B38] mt-1">{photo.title}</h2>
                  <p className="text-sm text-[#777D78] mt-1.5 leading-relaxed">{photo.caption}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <LightboxModal
        photos={filtered}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
};
