'use client';

import React from 'react';
import { MapPin, Clock, Phone, Mail, ExternalLink } from 'lucide-react';
import { MediaImage } from '../components/MediaImage';
import { MonggolMapGraphic } from '../components/MonggolMapGraphic';
import { PageHeader } from '../components/PageHeader';
import { useVillageData } from '../context/VillageDataContext';

const CHAPTERS = [
  { id: 'gambaran', label: '01. Gambaran Umum' },
  { id: 'sejarah', label: '02. Sejarah Singkat' },
  { id: 'geografis', label: '03. Geografis & Batas' },
  { id: 'visimisi', label: '04. Visi & Misi' },
  { id: 'peta', label: '05. Peta & Lokasi' },
];

export const ProfilPage: React.FC = () => {
  const { publicData } = useVillageData();
  const profile = publicData.profile;

  return (
    <div className="bg-[#F7F6F0]">
      <PageHeader
        eyebrow="Tentang Kalurahan"
        title="Profil Kalurahan Monggol"
        description={`${profile.kapanewon}, ${profile.kabupaten}, ${profile.provinsi}. Mengenal identitas wilayah, sejarah masyarakat, kondisi geografis, serta arah pembangunan kalurahan.`}
        breadcrumbLabel="Profil Kalurahan"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Navigasi Bab (Sidebar Editorial) */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24">
            <div className="bg-white border border-[#252B28]/10 rounded-xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#777D78] mb-3">
                Daftar Isi Profil
              </p>
              <nav className="space-y-1" aria-label="Bagian Profil Kalurahan">
                {CHAPTERS.map((ch) => (
                  <a
                    key={ch.id}
                    href={`#${ch.id}`}
                    className="block px-3 py-2 rounded-lg text-sm font-medium text-[#252B28]/80 hover:text-[#234B38] hover:bg-[#F7F6F0] transition-colors"
                  >
                    {ch.label}
                  </a>
                ))}
              </nav>

              <div className="mt-6 pt-5 border-t border-[#252B28]/10 space-y-2.5 text-xs text-[#777D78]">
                <div className="font-semibold text-[#234B38]">Ringkasan Administrasi</div>
                <div>Kalurahan: {profile.name.replace(/^Kalurahan\s+/i, '')}</div>
                <div>Kapanewon: {profile.kapanewon.replace(/^Kapanewon\s+/i, '')}</div>
                <div>Kabupaten: {profile.kabupaten.replace(/^Kabupaten\s+/i, '')}</div>
                <div>Provinsi: {profile.provinsi}</div>
              </div>
            </div>
          </aside>

          {/* Konten Utama Monograf */}
          <div className="lg:col-span-9 space-y-14">
            {/* 01. Gambaran Umum */}
            <section id="gambaran" className="scroll-mt-24">
              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#252B28]/10 mb-6">
                <MediaImage
                  image={
                    profile.heroPhoto?.url || profile.heroPhoto?.assetKey
                      ? profile.heroPhoto
                      : {
                          assetKey: 'heroLandscape',
                          alt: 'Lanskap perbukitan kapur dan permukiman pedesaan Gunungkidul',
                        }
                  }
                  className="w-full h-full"
                />
              </div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#376B4D]">
                01 · Gambaran Umum
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#234B38] mt-1.5">
                Identitas &amp; Karakter Masyarakat
              </h2>
              <p className="text-base text-[#252B28]/85 leading-relaxed mt-4 max-w-prose first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:text-[#234B38] first-letter:float-left first-letter:mr-3 first-letter:leading-none">
                {profile.shortDescription?.trim() ||
                  `Portal informasi resmi ${profile.name}, ${profile.kapanewon}, ${profile.kabupaten}.`}
              </p>
              {profile.areaOverview?.trim() && (
                <p className="text-base text-[#252B28]/85 leading-relaxed mt-4 max-w-prose">
                  {profile.areaOverview}
                </p>
              )}
            </section>

            {/* 02. Sejarah Singkat */}
            <section id="sejarah" className="scroll-mt-24 pt-10 border-t border-[#252B28]/10">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#376B4D]">
                02 · Sejarah Singkat
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#234B38] mt-1.5">
                Jejak Pembentukan &amp; Nilai Kebersamaan
              </h2>
              <div className="mt-5 space-y-4 text-base text-[#252B28]/85 leading-relaxed max-w-prose">
                {profile.historyParagraphs.length > 0 ? (
                  profile.historyParagraphs.map((p, idx) => <p key={idx}>{p}</p>)
                ) : profile.historySummary?.trim() ? (
                  <p>{profile.historySummary}</p>
                ) : (
                  <p className="text-sm text-[#777D78]">
                    Narasi sejarah Kalurahan Monggol belum ditambahkan melalui panel admin.
                  </p>
                )}
              </div>
            </section>

            {/* 03. Geografis & Batas */}
            <section id="geografis" className="scroll-mt-24 pt-10 border-t border-[#252B28]/10">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#376B4D]">
                03 · Kondisi Geografis
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#234B38] mt-1.5">
                Bentang Alam &amp; Batas Wilayah
              </h2>
              <p className="text-base text-[#252B28]/85 leading-relaxed mt-4 max-w-prose">
                {profile.geographyOverview?.trim() ||
                  'Terletak di kawasan karst perbukitan selatan Kabupaten Gunungkidul.'}
              </p>

              {profile.boundaries.length > 0 && (
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {profile.boundaries.map((b, idx) => (
                    <div
                      key={`${b.direction}-${idx}`}
                      className="bg-white border border-[#252B28]/10 rounded-xl p-4"
                    >
                      <div className="text-xs font-semibold text-[#376B4D]">{b.direction}</div>
                      <div className="text-sm font-medium text-[#252B28] mt-1">{b.neighbor}</div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 04. Visi & Misi */}
            <section id="visimisi" className="scroll-mt-24 pt-10 border-t border-[#252B28]/10">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#376B4D]">
                04 · Arah Pembangunan
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#234B38] mt-1.5">
                Visi &amp; Misi Kalurahan
              </h2>

              <div className="mt-6 bg-[#234B38] text-[#F7F6F0] rounded-xl p-6 sm:p-8">
                <div className="text-xs uppercase tracking-widest text-[#A8BEA5] font-semibold">
                  Rumusan Visi
                </div>
                <p className="font-serif text-xl sm:text-2xl text-white leading-relaxed mt-3">
                  {profile.vision?.trim()
                    ? `\u201C${profile.vision}\u201D`
                    : 'Visi kalurahan belum diisi melalui panel admin.'}
                </p>
              </div>

              {profile.missions.length > 0 && (
                <div className="mt-6 bg-white border border-[#252B28]/10 rounded-xl divide-y divide-[#252B28]/10">
                  {profile.missions.map((mission, idx) => (
                    <div key={idx} className="p-4 sm:p-5 flex items-start gap-4">
                      <span className="font-mono text-sm font-semibold text-[#376B4D] shrink-0">
                        0{idx + 1}
                      </span>
                      <p className="text-sm sm:text-base text-[#252B28]/85 leading-relaxed">
                        {mission}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 05. Peta & Lokasi */}
            <section id="peta" className="scroll-mt-24 pt-10 border-t border-[#252B28]/10">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#376B4D]">
                05 · Peta &amp; Kontak Kantor
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#234B38] mt-1.5 mb-6">
                Lokasi Balai Kalurahan
              </h2>

              <MonggolMapGraphic />

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-[#252B28]/10 rounded-xl p-5 space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#376B4D] shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <div className="text-xs font-semibold text-[#234B38]">Alamat Kantor</div>
                      <a
                        href="https://maps.app.goo.gl/snPB4KYcSjDpLDZq7?g_st=aw"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-[#234B38] hover:text-[#376B4D] underline underline-offset-4 mt-0.5 transition-colors"
                      >
                        <span>
                          {profile.officeAddressPlaceholder?.trim() ||
                            'Balai Kalurahan Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul'}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#376B4D] shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <div className="text-xs font-semibold text-[#234B38]">Jam Pelayanan</div>
                      <p className="text-sm text-[#777D78] mt-0.5">
                        {profile.serviceHoursPlaceholder?.trim() ||
                          'Senin – Kamis: 08.00 – 15.00 WIB · Jumat: 08.00 – 11.30 WIB'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-[#252B28]/10 rounded-xl p-5 space-y-3">
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#376B4D] shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <div className="text-xs font-semibold text-[#234B38]">Telepon Kantor</div>
                      <p className="text-sm text-[#777D78] mt-0.5">
                        {profile.contactPlaceholder.phone || '—'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-[#376B4D] shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <div className="text-xs font-semibold text-[#234B38]">Surel Resmi</div>
                      <p className="text-sm text-[#777D78] mt-0.5">
                        {profile.contactPlaceholder.email || '—'}
                      </p>
                    </div>
                  </div>
                  {profile.contactPlaceholder.website?.trim() && (
                    <div className="flex items-start gap-3">
                      <ExternalLink className="w-4 h-4 text-[#376B4D] shrink-0 mt-1" aria-hidden="true" />
                      <div>
                        <div className="text-xs font-semibold text-[#234B38]">Situs Web</div>
                        <p className="text-sm text-[#777D78] mt-0.5 break-all">
                          {profile.contactPlaceholder.website}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
