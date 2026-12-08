'use client';

import React from 'react';
import { Calendar, Compass, ExternalLink } from 'lucide-react';
import { MediaImage } from '../components/MediaImage';
import { PageHeader } from '../components/PageHeader';
import { useVillageData } from '../context/VillageDataContext';
import { isSafeHttpUrl } from '../lib/mediaUtils';

const CULTURAL_NOTES = [
  {
    season: 'Tradisi Bersih Desa / Rasulan',
    description:
      'Momen kebersamaan warga sebagai ungkapan syukur atas hasil panen dan keselamatan lingkungan, dimeriahkan kenduri dan seni karawitan.',
  },
  {
    season: 'Agenda Musyawarah & Gotong Royong',
    description:
      'Kegiatan kerja bakti padukuhan menjelang musim tanam serta penataan jalur lingkungan yang melibatkan pemuda karang taruna.',
  },
  {
    season: 'Kunjungan Edukasi Warga',
    description:
      'Pengenalan pertanian lahan kering, anyaman bambu, dan olahan pangan lokal bagi kelompok tamu, pelajar, maupun pengunjung kalurahan.',
  },
];

export const WisataPage: React.FC = () => {
  const { publicData } = useVillageData();
  const spots = publicData.tourismSpots;

  return (
    <div className="bg-[#F7F6F0] min-h-[70vh]">
      <PageHeader
        eyebrow="Alam, Tradisi & Budaya"
        title="Wisata & Budaya Monggol"
        description="Mengenal daya tarik lanskap perbukitan karst, ruang pelestarian seni karawitan, serta rintisan wisata edukasi berbasis masyarakat."
        breadcrumbLabel="Wisata & Budaya"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-14">
        {spots.length === 0 ? (
          <div className="bg-white border border-[#252B28]/10 rounded-xl p-10 text-center text-sm text-[#777D78]">
            Belum ada informasi wisata &amp; budaya yang dipublikasikan.
          </div>
        ) : (
          spots.map((spot, idx) => (
            <article
              key={spot.id}
              className="bg-white border border-[#252B28]/10 rounded-xl overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div
                  className={`lg:col-span-7 aspect-[16/10] lg:aspect-auto min-h-[300px] ${
                    idx % 2 === 1 ? 'lg:order-2' : ''
                  }`}
                >
                  <MediaImage image={spot.image} className="w-full h-full" />
                </div>

                <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#376B4D]">
                      <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {spot.category} · {spot.locationLabel}
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold text-[#234B38] mt-2">{spot.title}</h2>
                    <p className="text-sm sm:text-base text-[#252B28]/85 leading-relaxed mt-3">
                      {spot.editorialNarrative}
                    </p>

                    <ul className="mt-5 space-y-2 text-sm text-[#777D78] pt-5 border-t border-[#252B28]/10">
                      {spot.highlights.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[#376B4D] font-mono text-xs mt-0.5">—</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#252B28]/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#777D78]">
                    <span>
                      Waktu disarankan:{' '}
                      <span className="font-medium text-[#252B28]">{spot.bestVisitTime}</span>
                    </span>
                    {spot.mapsUrl && isSafeHttpUrl(spot.mapsUrl) && (
                      <a
                        href={spot.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-[#234B38] hover:text-[#376B4D]"
                      >
                        <span>Buka Peta</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))
        )}

        <section className="pt-8 border-t border-[#252B28]/10">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#376B4D]">
            <Calendar className="w-4 h-4" aria-hidden="true" />
            <span>Ritme Kehidupan Budaya</span>
          </div>
          <h2 className="text-2xl font-bold text-[#234B38] mt-2">
            Tradisi &amp; Agenda Kebersamaan
          </h2>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            {CULTURAL_NOTES.map((note) => (
              <div
                key={note.season}
                className="bg-white border border-[#252B28]/10 rounded-xl p-6"
              >
                <h3 className="text-base font-bold text-[#234B38]">{note.season}</h3>
                <p className="text-sm text-[#777D78] leading-relaxed mt-2">
                  {note.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
