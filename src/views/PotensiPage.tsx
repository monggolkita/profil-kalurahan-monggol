'use client';

import React, { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { MediaImage } from '../components/MediaImage';
import { PageHeader } from '../components/PageHeader';
import { useVillageData } from '../context/VillageDataContext';
import type { PotentialCategory } from '../types/village';

const CATEGORIES: ('Semua' | PotentialCategory)[] = [
  'Semua',
  'Pertanian',
  'Peternakan',
  'UMKM',
  'Ekonomi Kreatif',
  'Lingkungan',
  'Potensi Masyarakat',
];

export const PotensiPage: React.FC = () => {
  const { publicData } = useVillageData();
  const potentials = publicData.potentials;
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | PotentialCategory>('Semua');

  const filtered = useMemo(() => {
    if (selectedCategory === 'Semua') return potentials;
    return potentials.filter((p) => p.category === selectedCategory);
  }, [potentials, selectedCategory]);

  return (
    <div className="bg-[#F7F6F0] min-h-[70vh]">
      <PageHeader
        eyebrow="Sumber Daya & Pemberdayaan"
        title="Potensi Kalurahan Monggol"
        description="Pemetaan sektor pertanian, peternakan, UMKM, ekonomi kreatif, konservasi lingkungan, serta kekuatan sosial masyarakat Monggol."
        breadcrumbLabel="Potensi Kalurahan"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* Filter Kategori */}
        <div className="flex flex-wrap gap-2 pb-8 border-b border-[#252B28]/10">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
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

        {/* Daftar Potensi Bergaya Editorial Bergantian */}
        {filtered.length === 0 ? (
          <div className="mt-10 bg-white border border-[#252B28]/10 rounded-xl p-10 text-center text-sm text-[#777D78]">
            Belum ada data potensi kalurahan yang dipublikasikan pada kategori ini.
          </div>
        ) : (
          <div className="mt-10 space-y-10">
            {filtered.map((item, idx) => (
              <article
                key={item.id}
                className="bg-white border border-[#252B28]/10 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
              >
                <div
                  className={`lg:col-span-5 aspect-[4/3] lg:aspect-auto min-h-[260px] ${
                    idx % 2 === 1 ? 'lg:order-2' : ''
                  }`}
                >
                  <MediaImage image={item.image} className="w-full h-full" />
                </div>

                <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
                  <div className="text-xs font-semibold text-[#376B4D] uppercase tracking-wider">
                    {item.category} · {item.locationNote}
                  </div>
                  <h2 className="text-2xl font-bold text-[#234B38] mt-2">{item.title}</h2>
                  <p className="text-sm sm:text-base text-[#252B28]/85 leading-relaxed mt-3">
                    {item.fullDescription}
                  </p>

                  <ul className="mt-5 space-y-2 pt-5 border-t border-[#252B28]/10">
                    {item.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-[#777D78]">
                        <Check className="w-4 h-4 text-[#376B4D] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
