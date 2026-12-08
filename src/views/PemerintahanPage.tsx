'use client';

import React, { useMemo, useState } from 'react';
import { MediaImage } from '../components/MediaImage';
import { PageHeader } from '../components/PageHeader';
import { useVillageData } from '../context/VillageDataContext';
import type { OfficialTier } from '../types/village';

const TIER_FILTERS: ('Semua' | OfficialTier)[] = [
  'Semua',
  'Lurah',
  'Sekretariat',
  'Pelaksana Teknis',
  'Kewilayahan',
];

export const PemerintahanPage: React.FC = () => {
  const { publicData } = useVillageData();
  const officials = publicData.officials;
  const [activeTier, setActiveTier] = useState<'Semua' | OfficialTier>('Semua');
  const [selectedId, setSelectedId] = useState<string>(officials[0]?.id || '');

  const filteredOfficials = useMemo(() => {
    if (activeTier === 'Semua') return officials;
    return officials.filter((item) => item.tier === activeTier);
  }, [officials, activeTier]);

  const selectedOfficial =
    officials.find((o) => o.id === selectedId) || filteredOfficials[0] || officials[0];

  const profileLurahPhoto = publicData.profile.lurahWelcome.photo;
  const resolveOfficialPhoto = (person: (typeof officials)[number]) =>
    person.photo?.url
      ? person.photo
      : person.tier === 'Lurah' && profileLurahPhoto?.url
        ? profileLurahPhoto
        : undefined;
  const selectedPhoto = selectedOfficial ? resolveOfficialPhoto(selectedOfficial) : undefined;

  return (
    <div className="bg-[#F7F6F0] min-h-[70vh]">
      <PageHeader
        eyebrow="Tata Kelola & Aparatur"
        title="Pemerintahan Kalurahan"
        description="Struktur Organisasi dan Tata Kerja (SOTK) Kalurahan Monggol beserta gambaran tugas pokok masing-masing unsur perangkat kalurahan."
        breadcrumbLabel="Pemerintahan"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="flex flex-wrap items-center gap-2 pb-8 border-b border-[#252B28]/10">
          {TIER_FILTERS.map((tier) => {
            const active = activeTier === tier;
            return (
              <button
                key={tier}
                type="button"
                onClick={() => setActiveTier(tier)}
                className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#234B38] text-white'
                    : 'bg-white border border-[#252B28]/12 text-[#252B28] hover:border-[#376B4D]'
                }`}
              >
                {tier}
              </button>
            );
          })}
        </div>

        {filteredOfficials.length === 0 ? (
          <div className="mt-8 bg-white border border-[#252B28]/10 rounded-xl p-10 text-center text-sm text-[#777D78]">
            Belum ada data perangkat kalurahan yang dipublikasikan pada kategori ini.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredOfficials.map((person) => {
                const isSelected = selectedOfficial?.id === person.id;
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => setSelectedId(person.id)}
                    className={`text-left rounded-xl p-5 border transition-colors flex items-start gap-4 ${
                      isSelected
                        ? 'bg-[#234B38] text-white border-[#234B38]'
                        : 'bg-white text-[#252B28] border-[#252B28]/10 hover:border-[#376B4D]'
                    }`}
                  >
                    {(() => {
                      const cardPhoto = resolveOfficialPhoto(person);
                      return cardPhoto?.url ? (
                        <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-black/10">
                          <MediaImage image={cardPhoto} className="w-full h-full" />
                        </div>
                      ) : (
                        <div
                        className={`w-12 h-12 rounded-lg flex items-center justify-center font-mono text-sm font-semibold shrink-0 ${
                          isSelected
                            ? 'bg-white/15 text-white'
                            : 'bg-[#F7F6F0] text-[#234B38]'
                        }`}
                      >
                        {person.initials}
                      </div>
                      );
                    })()}
                    <div className="min-w-0">
                      <div
                        className={`text-xs font-medium ${
                          isSelected ? 'text-[#A8BEA5]' : 'text-[#376B4D]'
                        }`}
                      >
                        {person.tier}
                      </div>
                      <div className="text-base font-bold mt-0.5 leading-snug">
                        {person.position}
                      </div>
                      <div
                        className={`text-xs mt-1 ${
                          isSelected ? 'text-white/80' : 'text-[#777D78]'
                        }`}
                      >
                        {person.namePlaceholder}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedOfficial && (
              <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#252B28]/12 rounded-xl p-6 sm:p-7">
                <div className="flex items-center gap-4 pb-5 border-b border-[#252B28]/10">
                  {selectedPhoto?.url ? (
                    <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-[#252B28]/10">
                      <MediaImage image={selectedPhoto} className="w-full h-full" />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-[#234B38] text-[#F7F6F0] flex items-center justify-center font-serif text-xl font-semibold shrink-0">
                      {selectedOfficial.initials}
                    </div>
                  )}
                  <div>
                    <div className="text-xs font-semibold text-[#376B4D] uppercase tracking-wider">
                      {selectedOfficial.tier}
                    </div>
                    <h2 className="text-xl font-bold text-[#234B38] mt-0.5">
                      {selectedOfficial.position}
                    </h2>
                    <p className="text-sm text-[#777D78]">{selectedOfficial.namePlaceholder}</p>
                  </div>
                </div>

                <dl className="mt-5 space-y-4">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#777D78]">
                      Unit Kerja
                    </dt>
                    <dd className="text-sm font-medium text-[#252B28] mt-1">
                      {selectedOfficial.unit}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#777D78]">
                      Ringkasan Tugas &amp; Fungsi
                    </dt>
                    <dd className="text-sm text-[#252B28]/85 leading-relaxed mt-1">
                      {selectedOfficial.dutiesSummary}
                    </dd>
                  </div>
                </dl>
              </aside>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
