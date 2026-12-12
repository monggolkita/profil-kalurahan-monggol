'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Compass,
  ExternalLink,
  Landmark,
  MapPin,
  Sprout,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { LightboxModal } from '../components/LightboxModal';
import { MediaImage } from '../components/MediaImage';
import { MonggolMapGraphic } from '../components/MonggolMapGraphic';
import { EMPTY_VILLAGE_DB, useVillageData } from '../context/VillageDataContext';
import { formatPublishedDate } from '../lib/mediaUtils';

export const HomePage: React.FC = () => {
  const { publicData } = useVillageData();
  const profile = publicData?.profile || EMPTY_VILLAGE_DB.profile;
  const officials = Array.isArray(publicData?.officials) ? publicData.officials : [];
  const infographics = publicData?.infographics || EMPTY_VILLAGE_DB.infographics;
  const potentials = Array.isArray(publicData?.potentials) ? publicData.potentials : [];
  const tourismSpots = Array.isArray(publicData?.tourismSpots) ? publicData.tourismSpots : [];
  const news = Array.isArray(publicData?.news) ? publicData.news : [];
  const umkmProducts = Array.isArray(publicData?.umkmProducts) ? publicData.umkmProducts : [];
  const gallery = Array.isArray(publicData?.galleryPhotos) ? publicData.galleryPhotos : [];

  const [expandedSambutan, setExpandedSambutan] = useState(false);
  const [activePotentialIdx, setActivePotentialIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const featuredArticle = news.find((a) => a.featured) || news[0];
  const secondaryArticles = featuredArticle
    ? news.filter((a) => a.id !== featuredArticle.id).slice(0, 2)
    : [];
  const archiveArticles = featuredArticle
    ? news.filter((a) => a.id !== featuredArticle.id).slice(2, 4)
    : [];

  const lurah = officials.find((o) => o.tier === 'Lurah');
  const carik = officials.find(
    (o) => o.id !== lurah?.id && o.position.toLowerCase().includes('carik')
  );
  const kaurAndKasi = officials.filter(
    (o) =>
      o.id !== lurah?.id &&
      o.id !== carik?.id &&
      (o.tier === 'Sekretariat' || o.tier === 'Pelaksana Teknis')
  );
  const dukuhSample = officials.filter((o) => o.tier === 'Kewilayahan').slice(0, 4);

  const effectiveLurahWelcomePhoto =
    profile.lurahWelcome.photo?.url || !lurah?.photo?.url
      ? profile.lurahWelcome.photo
      : {
          ...lurah.photo,
          caption: profile.lurahWelcome.photo?.caption,
          alt: profile.lurahWelcome.photo?.alt || lurah.photo.alt,
        };

  const activePotential = potentials[activePotentialIdx] || potentials[0];
  const featuredTourism = tourismSpots[0];
  const secondaryTourism = tourismSpots.slice(1, 3);

  return (
    <div>
      {/* B. HERO SECTION */}
      <section className="relative min-h-[78vh] lg:min-h-[84vh] flex items-end bg-[#1B3829] overflow-hidden">
        <div className="absolute inset-0">
          <MediaImage
            image={
              profile.heroPhoto?.url || profile.heroPhoto?.assetKey
                ? profile.heroPhoto
                : {
                    assetKey: 'heroLandscape',
                    alt: 'Pemandangan lanskap perbukitan kapur dan permukiman pedesaan Gunungkidul pada pagi hari',
                  }
            }
            className="w-full h-full"
            priority
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#14291E]/90 via-[#14291E]/50 to-[#14291E]/25"
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 pb-14 sm:pb-20">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold tracking-widest uppercase text-[#A8BEA5]">
              Selamat Datang di · {profile.kapanewon}, {profile.kabupaten}
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mt-3 leading-[1.08]">
              {profile.name}
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-[#F7F6F0]/90 leading-relaxed mt-4 max-w-xl">
              {profile.tagline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#jelajahi"
                className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-[#376B4D] hover:bg-[#2E5B41] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Jelajahi Kalurahan</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <Link
                href="/profil"
                className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-lg border border-white/40 bg-white/10 hover:bg-white/20 text-white text-sm font-medium backdrop-blur-[2px] transition-colors whitespace-nowrap"
              >
                Tentang Monggol
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* C. QUICK INFORMATION / JELAJAHI MONGGOL */}
      <section id="jelajahi" className="bg-[#F7F6F0] py-16 lg:py-20 border-b border-[#252B28]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#376B4D]">
                Akses Informasi Utama
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#234B38] mt-2">
                Jelajahi Monggol
              </h2>
              <p className="text-base text-[#777D78] mt-3 leading-relaxed">
                Kenali lebih dekat wilayah, masyarakat, potensi, dan kehidupan di Kalurahan Monggol.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Shortcut 1 — Profil Kalurahan */}
            <Link
              href="/profil"
              className="bg-[#234B38] text-[#F7F6F0] rounded-xl p-6 sm:p-7 flex flex-col justify-between min-h-[220px] h-full hover:bg-[#1E4130] transition-colors group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#A8BEA5]">01</span>
                <Landmark className="w-5 h-5 text-[#A8BEA5]" aria-hidden="true" />
              </div>
              <div className="mt-6">
                <h3 className="text-lg font-bold text-white group-hover:underline underline-offset-4">
                  Profil Kalurahan
                </h3>
                <p className="text-sm text-[#F7F6F0]/80 mt-2 leading-relaxed">
                  Sejarah singkat, bentang wilayah karst Saptosari, visi misi, dan gambaran kehidupan masyarakat.
                </p>
              </div>
            </Link>

            {/* Shortcut 2 — Infografis */}
            <Link
              href="/infografis"
              className="bg-white border border-[#252B28]/10 rounded-xl p-6 sm:p-7 flex flex-col justify-between min-h-[220px] h-full hover:border-[#376B4D] transition-colors group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#777D78]">02</span>
                <BarChart3 className="w-5 h-5 text-[#376B4D]" aria-hidden="true" />
              </div>
              <div className="mt-6">
                <h3 className="text-lg font-bold text-[#234B38] group-hover:underline underline-offset-4">
                  Infografis
                </h3>
                <p className="text-sm text-[#777D78] mt-2 leading-relaxed">
                  Data kependudukan, struktur usia, mata pencaharian, dan pembagian padukuhan.
                </p>
              </div>
            </Link>

            {/* Shortcut 3 — Pemerintahan */}
            <Link
              href="/pemerintahan"
              className="bg-white border border-[#252B28]/10 rounded-xl p-6 sm:p-7 flex flex-col justify-between min-h-[220px] h-full hover:border-[#376B4D] transition-colors group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#777D78]">03</span>
                <Users className="w-5 h-5 text-[#376B4D]" aria-hidden="true" />
              </div>
              <div className="mt-6">
                <h3 className="text-lg font-bold text-[#234B38] group-hover:underline underline-offset-4">
                  Pemerintahan
                </h3>
                <p className="text-sm text-[#777D78] mt-2 leading-relaxed">
                  Struktur organisasi tata kerja pemerintahan kalurahan, pamong, serta unsur dukuh.
                </p>
              </div>
            </Link>

            {/* Shortcut 4 — Potensi Lokal */}
            <Link
              href="/potensi"
              className="bg-[#EAECE2] border border-[#252B28]/10 rounded-xl p-6 sm:p-7 flex flex-col justify-between min-h-[220px] h-full hover:border-[#376B4D] transition-colors group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#376B4D]">04</span>
                <Sprout className="w-5 h-5 text-[#234B38]" aria-hidden="true" />
              </div>
              <div className="mt-6">
                <h3 className="text-lg font-bold text-[#234B38] group-hover:underline underline-offset-4">
                  Potensi Lokal
                </h3>
                <p className="text-sm text-[#252B28]/75 mt-2 leading-relaxed">
                  Sumber daya pertanian lahan kering, peternakan rakyat, UMKM, dan lingkungan.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* D. SAMBUTAN LURAH */}
      <section id="sambutan" className="bg-white py-16 lg:py-24 border-b border-[#252B28]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-5 flex flex-col">
              <div className="aspect-[3/4] lg:flex-1 rounded-xl overflow-hidden border border-[#252B28]/10">
                <MediaImage image={effectiveLurahWelcomePhoto} className="w-full h-full" />
              </div>
              {profile.lurahWelcome.photo.caption?.trim() && (
                <p className="text-xs font-serif italic text-[#777D78] mt-2.5">
                  {profile.lurahWelcome.photo.caption}
                </p>
              )}
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#376B4D]">
                Prakata Pimpinan Kalurahan
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#234B38] mt-2">
                Sambutan Lurah
              </h2>

              <div className="mt-5 pb-5 border-b border-[#252B28]/10">
                <p className="text-lg font-semibold text-[#252B28]">
                  {profile.lurahWelcome.namePlaceholder}
                </p>
                <p className="text-sm text-[#777D78]">{profile.lurahWelcome.position}</p>
              </div>

              <blockquote className="mt-6 py-5 border-b border-[#252B28]/10 font-serif text-lg sm:text-xl leading-relaxed text-[#252B28]">
                {profile.lurahWelcome.message?.trim()
                  ? `\u201C${profile.lurahWelcome.message}\u201D`
                  : 'Selamat datang di portal informasi resmi Pemerintah Kalurahan Monggol.'}
              </blockquote>

              {expandedSambutan && profile.lurahWelcome.extendedMessage.length > 0 && (
                <div className="mt-5 space-y-3 text-base text-[#252B28]/85 leading-relaxed">
                  {profile.lurahWelcome.extendedMessage.map((para, index) => (
                    <p key={index}>{para}</p>
                  ))}
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-4">
                {profile.lurahWelcome.extendedMessage.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setExpandedSambutan((prev) => !prev)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-medium transition-colors"
                  >
                    <span>{expandedSambutan ? 'Tutup Sambutan' : 'Selengkapnya'}</span>
                  </button>
                )}
                <Link
                  href="/profil"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#376B4D] hover:text-[#234B38] transition-colors"
                >
                  <span>Baca Profil Kalurahan</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* E. PROFIL KALURAHAN */}
      <section className="bg-[#F7F6F0] py-16 lg:py-24 border-b border-[#252B28]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#376B4D]">
                Mengenal Wilayah &amp; Sejarah
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#234B38] mt-2">
                Profil Kalurahan Monggol
              </h2>
              <p className="text-base text-[#252B28]/85 leading-relaxed mt-5">
                {profile.shortDescription}
              </p>

              <div className="mt-8 divide-y divide-[#252B28]/10 border-t border-b border-[#252B28]/10">
                <div className="py-4">
                  <h3 className="text-sm font-bold text-[#234B38]">Letak Geografis &amp; Wilayah</h3>
                  <p className="text-sm text-[#777D78] leading-relaxed mt-1">
                    {[profile.geographyOverview, profile.areaOverview].filter(Boolean).join(' ') ||
                      'Informasi geografis wilayah Kalurahan Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul.'}
                  </p>
                </div>
                <div className="py-4">
                  <h3 className="text-sm font-bold text-[#234B38]">Sejarah Singkat</h3>
                  <p className="text-sm text-[#777D78] leading-relaxed mt-1">
                    {profile.historySummary?.trim() ||
                      'Jejak pembentukan dan perkembangan masyarakat Kalurahan Monggol.'}
                  </p>
                </div>
                <div className="py-4">
                  <h3 className="text-sm font-bold text-[#234B38]">Visi &amp; Misi Kalurahan</h3>
                  <p className="text-sm text-[#252B28] font-medium leading-relaxed mt-1">
                    {profile.vision?.trim()
                      ? `\u201C${profile.vision}\u201D`
                      : 'Visi pembangunan Kalurahan Monggol tersedia pada halaman Profil Kalurahan.'}
                  </p>
                  {profile.missions.length > 0 && (
                    <ul className="mt-2.5 space-y-1.5 text-sm text-[#777D78]">
                      {profile.missions.slice(0, 3).map((m, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#376B4D] font-mono text-xs mt-1">0{idx + 1}.</span>
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="mt-8">
                <Link
                  href="/profil"
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-medium transition-colors"
                >
                  <span>Kenali Monggol</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 lg:sticky lg:top-24">
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#252B28]/10">
                <MediaImage
                  image={
                    profile.areaPhoto?.url || profile.areaPhoto?.assetKey
                      ? profile.areaPhoto
                      : {
                          assetKey: 'agricultureTerraces',
                          alt: 'Bentang alam lahan pertanian terasering batu kapur di wilayah perbukitan Gunungkidul',
                        }
                  }
                  className="w-full h-full"
                />
              </div>
              <p className="text-xs font-serif italic text-[#777D78] mt-3">
                {profile.areaPhoto?.caption?.trim() ||
                  'Fig. 1 — Karakteristik lahan tegalan berteras di kawasan perbukitan kapur selatan Gunungkidul.'}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4 pt-6 border-t border-[#252B28]/10">
                <div>
                  <div className="text-xs text-[#777D78]">Kapanewon</div>
                  <div className="text-sm font-semibold text-[#234B38] mt-0.5">{profile.kapanewon}</div>
                </div>
                <div>
                  <div className="text-xs text-[#777D78]">Kabupaten</div>
                  <div className="text-sm font-semibold text-[#234B38] mt-0.5">{profile.kabupaten}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* F. PETA KALURAHAN */}
      <section className="bg-white py-16 lg:py-20 border-b border-[#252B28]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <MonggolMapGraphic />
            </div>
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#376B4D]">
                Orientasi Wilayah
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#234B38] mt-2">
                Peta &amp; Lokasi Kalurahan
              </h2>
              <p className="text-sm sm:text-base text-[#777D78] leading-relaxed mt-3">
                Kalurahan Monggol terletak di kawasan Kapanewon Saptosari, Kabupaten Gunungkidul. Gunakan peta interaktif di samping untuk meninjau lokasi Kantor Kalurahan maupun cakupan wilayah Kalurahan Monggol secara langsung melalui Google Maps.
              </p>

              <a
                href="https://maps.app.goo.gl/snPB4KYcSjDpLDZq7?g_st=aw"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 p-4 bg-[#F7F6F0] hover:bg-[#EAECE2] rounded-lg border border-[#252B28]/10 hover:border-[#376B4D] transition-colors flex items-start justify-between gap-3 group"
              >
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#376B4D] shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="text-sm font-medium text-[#252B28] group-hover:text-[#234B38] group-hover:underline underline-offset-4">
                    {profile.officeAddressPlaceholder?.trim() ||
                      'Balai Kalurahan Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul'}
                  </span>
                </div>
                <ExternalLink
                  className="w-4 h-4 text-[#376B4D] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              </a>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/profil#peta"
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg border border-[#234B38] text-[#234B38] hover:bg-[#234B38] hover:text-white text-sm font-semibold transition-colors"
                >
                  <span>Lihat Profil &amp; Lokasi</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <a
                  href="https://maps.app.goo.gl/snPB4KYcSjDpLDZq7?g_st=aw"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold transition-colors"
                >
                  <span>Buka Maps Kantor</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* G. PEMERINTAHAN / SOTK */}
      <section className="bg-[#F7F6F0] py-16 lg:py-24 border-b border-[#252B28]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#376B4D]">
                Struktur Organisasi &amp; Tata Kerja (SOTK)
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#234B38] mt-2">
                Pemerintahan Kalurahan
              </h2>
              <p className="text-base text-[#777D78] mt-2">
                Mengenal perangkat dan struktur pemerintahan Kalurahan Monggol.
              </p>
            </div>
            <Link
              href="/pemerintahan"
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-medium transition-colors whitespace-nowrap self-start md:self-auto"
            >
              <span>Lihat Struktur Lengkap</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Bagan Hirarki Ringkas */}
          {officials.length === 0 ? (
            <div className="bg-white border border-[#252B28]/10 rounded-xl p-8 text-center text-sm text-[#777D78]">
              Data perangkat kalurahan belum dipublikasikan oleh admin kalurahan.
            </div>
          ) : (
            <div className="space-y-6">
              {/* Tingkat Pimpinan & Sekretariat */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
                {[lurah, carik].filter(Boolean).map((person) => {
                  const personPhoto = person!.photo?.url
                    ? person!.photo
                    : person!.tier === 'Lurah' && profile.lurahWelcome.photo?.url
                      ? profile.lurahWelcome.photo
                      : undefined;
                  return (
                    <div
                      key={person!.id}
                      className="bg-white border border-[#252B28]/12 rounded-xl p-5 flex items-center gap-4"
                    >
                      {personPhoto?.url ? (
                        <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-[#252B28]/10">
                          <MediaImage image={personPhoto} className="w-full h-full" />
                        </div>
                      ) : (
                        <div className="w-14 h-14 rounded-lg bg-[#234B38] text-[#F7F6F0] flex items-center justify-center font-serif text-lg font-semibold shrink-0">
                          {person!.initials}
                        </div>
                      )}
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[#376B4D]">{person!.position}</div>
                      <div className="text-base font-bold text-[#252B28] truncate mt-0.5">
                        {person!.namePlaceholder}
                      </div>
                      <div className="text-xs text-[#777D78] mt-0.5">{person!.unit}</div>
                    </div>
                  </div>
                  );
                })}
              </div>

              {/* Tingkat Kaur & Kasi */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {kaurAndKasi.map((person) => (
                  <div
                    key={person.id}
                    className="bg-white border border-[#252B28]/10 rounded-xl p-4 flex items-center gap-3.5"
                  >
                    {person.photo?.url ? (
                      <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-[#252B28]/10">
                        <MediaImage image={person.photo} className="w-full h-full" />
                      </div>
                    ) : (
                      <div className="w-11 h-11 rounded-lg bg-[#EAECE2] text-[#234B38] flex items-center justify-center font-mono text-xs font-semibold shrink-0">
                        {person.initials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-xs text-[#376B4D] font-medium truncate">
                        {person.position}
                      </div>
                      <div className="text-sm font-semibold text-[#252B28] truncate">
                        {person.namePlaceholder}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tingkat Dukuh (Pratinjau) */}
              {dukuhSample.length > 0 && (
                <div className="pt-4 border-t border-[#252B28]/10">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#777D78] mb-3">
                    Perwakilan Unsur Kewilayahan (Dukuh)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {dukuhSample.map((dukuh) => (
                      <div
                        key={dukuh.id}
                        className="bg-[#FFFFFF]/70 border border-[#252B28]/10 rounded-lg px-4 py-3 flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {dukuh.photo?.url && (
                            <div className="w-9 h-9 rounded-md overflow-hidden shrink-0 border border-[#252B28]/10">
                              <MediaImage image={dukuh.photo} className="w-full h-full" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#234B38] truncate">
                              {dukuh.position}
                            </div>
                            <div className="text-xs text-[#777D78] truncate">
                              {dukuh.namePlaceholder}
                            </div>
                          </div>
                        </div>
                        {!dukuh.photo?.url && (
                          <span className="text-[11px] font-mono text-[#376B4D] shrink-0">
                            {dukuh.initials}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* H. INFOGRAFIS KALURAHAN */}
      <section className="bg-[#234B38] text-[#F7F6F0] py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A8BEA5]">
                Statistik Wilayah Kalurahan
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white mt-2">
                Infografis Kalurahan Monggol
              </h2>
              <p className="text-sm sm:text-base text-[#F7F6F0]/80 mt-2 max-w-2xl">
                Ringkasan data kependudukan, pembagian wilayah padukuhan, dan profil mata pencaharian masyarakat Kalurahan Monggol.
              </p>
            </div>
            <Link
              href="/infografis"
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-white text-[#234B38] hover:bg-[#F7F6F0] text-sm font-semibold transition-colors whitespace-nowrap self-start md:self-auto"
            >
              <span>Lihat Infografis Lengkap</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {infographics.summaryStats.length === 0 ? (
            <div className="border border-white/15 bg-white/[0.04] rounded-xl p-6 text-center text-sm text-[#F7F6F0]/80">
              Data statistik utama wilayah belum dipublikasikan oleh admin kalurahan.
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {infographics.summaryStats.map((stat) => (
                <div
                  key={stat.id}
                  className="border border-white/15 bg-white/[0.04] rounded-xl p-5 sm:p-6"
                >
                  <div className="text-xs text-[#A8BEA5] font-medium">{stat.label}</div>
                  <div className="text-3xl sm:text-4xl font-bold text-white tabular-nums mt-2 tracking-tight">
                    {stat.value}
                  </div>
                  <div className="text-xs text-[#F7F6F0]/80 mt-1">{stat.unit}</div>
                  <div className="text-[11px] text-[#A8BEA5]/80 mt-3 pt-3 border-t border-white/10">
                    {stat.note}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Bagan Proporsi Sektor Kehidupan (SVG/CSS Ringkas) */}
          <div className="mt-10 pt-10 border-t border-white/15 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <h3 className="text-lg font-semibold text-white">
                Gambaran Mata Pencaharian Warga
              </h3>
              <p className="text-sm text-[#F7F6F0]/75 mt-2 leading-relaxed">
                Aktivitas pertanian lahan kering dan palawija menjadi tumpuan utama kehidupan ekonomi warga Monggol, didukung UMKM rumahan dan peternakan rakyat.
              </p>
            </div>
            <div className="lg:col-span-7 space-y-3.5">
              {infographics.livelihoodDistribution.length === 0 ? (
                <p className="text-sm text-[#F7F6F0]/75">
                  Data distribusi mata pencaharian belum dipublikasikan.
                </p>
              ) : (
                infographics.livelihoodDistribution.map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                      <span className="text-[#F7F6F0]/90">{item.label}</span>
                      <span className="font-mono tabular-nums text-[#A8BEA5]">
                        {item.percentage}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#A8BEA5]"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* I. POTENSI KALURAHAN */}
      <section className="bg-white py-16 lg:py-24 border-b border-[#252B28]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#376B4D]">
                Kekayaan Sumber Daya &amp; Masyarakat
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#234B38] mt-2">
                Potensi Lokal Monggol
              </h2>
              <p className="text-base text-[#777D78] mt-2">
                Berbagai potensi lokal yang menjadi bagian dari kehidupan dan perkembangan Kalurahan Monggol.
              </p>
            </div>
            <Link
              href="/potensi"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#234B38] hover:text-[#376B4D] transition-colors whitespace-nowrap"
            >
              <span>Semua Potensi Kalurahan</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Layout Asimetris Berbasis Sorotan Gambar + Daftar Kategori */}
          {activePotential ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-6">
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#252B28]/10">
                  <MediaImage image={activePotential.image} className="w-full h-full" />
                </div>
                <div className="mt-5">
                  <div className="text-xs font-medium text-[#376B4D]">
                    {activePotential.category} · {activePotential.locationNote}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#234B38] mt-1.5">
                    {activePotential.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#777D78] leading-relaxed mt-2">
                    {activePotential.fullDescription}
                  </p>
                  <Link
                    href="/potensi"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#234B38] hover:text-[#376B4D] mt-4"
                  >
                    <span>Pelajari Selengkapnya</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

            <div className="lg:col-span-6 divide-y divide-[#252B28]/10 border-t border-b border-[#252B28]/10">
              {potentials.map((item, idx) => {
                const isSelected = idx === activePotentialIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivePotentialIdx(idx)}
                    className={`w-full text-left py-4 px-4 transition-colors flex items-start justify-between gap-4 ${
                      isSelected ? 'bg-[#F7F6F0]' : 'hover:bg-[#F7F6F0]/60'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-medium text-[#376B4D]">
                        0{idx + 1} · {item.category}
                      </div>
                      <div className="text-base font-bold text-[#234B38] mt-0.5">
                        {item.title}
                      </div>
                      <p className="text-sm text-[#777D78] mt-1 line-clamp-2">
                        {item.shortDescription}
                      </p>
                    </div>
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 mt-1 transition-transform ${
                        isSelected ? 'text-[#234B38] translate-x-0.5' : 'text-[#777D78]'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
            </div>
          ) : (
            <p className="text-sm text-[#777D78]">Belum ada data potensi yang ditambahkan.</p>
          )}
        </div>
      </section>

      {/* J. WISATA & BUDAYA */}
      <section className="bg-[#F7F6F0] py-16 lg:py-24 border-b border-[#252B28]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#376B4D]">
                Daya Tarik Alam &amp; Kearifan Lokal
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#234B38] mt-2">
                Wisata &amp; Budaya
              </h2>
            </div>
            <Link
              href="/wisata"
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-medium transition-colors whitespace-nowrap self-start md:self-auto"
            >
              <span>Jelajahi Wisata</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Sorotan Editorial Lebar */}
          {!featuredTourism && secondaryTourism.length === 0 ? (
            <div className="bg-white border border-[#252B28]/10 rounded-xl p-8 text-center text-sm text-[#777D78]">
              Data destinasi wisata &amp; budaya belum dipublikasikan.
            </div>
          ) : (
            <>
              {featuredTourism && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-8 aspect-[16/9] rounded-xl overflow-hidden border border-[#252B28]/10">
                    <MediaImage image={featuredTourism.image} className="w-full h-full" />
                  </div>
                  <div className="lg:col-span-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#376B4D]">
                      <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{featuredTourism.locationLabel}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-[#234B38] mt-2">
                      {featuredTourism.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#252B28]/80 leading-relaxed mt-3">
                      {featuredTourism.editorialNarrative}
                    </p>
                    <p className="text-xs text-[#777D78] mt-4">
                      Waktu kunjungan disarankan: {featuredTourism.bestVisitTime}
                    </p>
                  </div>
                </div>
              )}

              {/* Rintisan Lainnya */}
              {secondaryTourism.length > 0 && (
                <div className="mt-10 pt-8 border-t border-[#252B28]/10 grid grid-cols-1 md:grid-cols-2 gap-8">
                  {secondaryTourism.map((spot) => (
                    <div key={spot.id} className="flex flex-col sm:flex-row gap-5 items-start">
                      <div className="w-full sm:w-44 aspect-[4/3] rounded-lg overflow-hidden shrink-0 border border-[#252B28]/10">
                        <MediaImage image={spot.image} className="w-full h-full" />
                      </div>
                      <div>
                        <div className="text-xs text-[#376B4D] font-medium">
                          {spot.category} · {spot.locationLabel}
                        </div>
                        <h4 className="text-base font-bold text-[#234B38] mt-1">{spot.title}</h4>
                        <p className="text-sm text-[#777D78] mt-1.5 leading-relaxed">
                          {spot.shortDescription}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* K. BERITA KALURAHAN */}
      <section className="bg-white py-16 lg:py-24 border-b border-[#252B28]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#376B4D]">
                Kabar &amp; Informasi Masyarakat
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#234B38] mt-2">
                Informasi &amp; Berita Monggol
              </h2>
            </div>
            <Link
              href="/berita"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#234B38] hover:text-[#376B4D] transition-colors whitespace-nowrap"
            >
              <span>Lihat Semua Berita</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {featuredArticle ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
              {/* Berita Utama */}
              <article className="lg:col-span-7 group">
                <Link href={`/berita/${featuredArticle.slug}`} className="block">
                  <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#252B28]/10">
                    <MediaImage
                      image={featuredArticle.image}
                      className="w-full h-full"
                      imgClassName="group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#777D78]">
                    <span className="font-semibold text-[#376B4D]">{featuredArticle.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {formatPublishedDate(
                        featuredArticle.publishedTimestamp,
                        featuredArticle.publishedAt
                      )}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredArticle.kind || 'Berita'}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#234B38] mt-2 group-hover:underline underline-offset-4">
                    {featuredArticle.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#777D78] leading-relaxed mt-2">
                    {featuredArticle.excerpt}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#376B4D] mt-3">
                    <span>Baca selengkapnya</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </Link>
              </article>

            {/* Berita Sekunder & Daftar Arsip */}
            <div className="lg:col-span-5 flex flex-col divide-y divide-[#252B28]/10 border-t border-b border-[#252B28]/10">
              {secondaryArticles.map((article) => (
                <article key={article.id} className="py-5 first:pt-0 lg:first:pt-2 group">
                  <Link href={`/berita/${article.slug}`} className="flex gap-4 items-start">
                    <div className="w-28 sm:w-32 aspect-[4/3] rounded-lg overflow-hidden shrink-0 border border-[#252B28]/10">
                      <MediaImage image={article.image} className="w-full h-full" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-[#777D78]">
                        <span className="font-medium text-[#376B4D]">{article.category}</span> ·{' '}
                        {formatPublishedDate(article.publishedTimestamp, article.publishedAt)}
                      </div>
                      <h4 className="text-base font-bold text-[#234B38] mt-1 leading-snug group-hover:underline underline-offset-4">
                        {article.title}
                      </h4>
                      <p className="text-xs text-[#777D78] mt-1.5 line-clamp-2">
                        {article.excerpt}
                      </p>
                    </div>
                  </Link>
                </article>
              ))}

              {archiveArticles.map((article) => (
                <article key={article.id} className="py-4 group">
                  <Link href={`/berita/${article.slug}`} className="block">
                    <div className="text-xs text-[#777D78]">
                      <span className="font-medium text-[#376B4D]">{article.category}</span> ·{' '}
                      {formatPublishedDate(article.publishedTimestamp, article.publishedAt)}
                    </div>
                    <h4 className="text-sm font-semibold text-[#252B28] mt-1 group-hover:text-[#234B38] group-hover:underline underline-offset-4">
                      {article.title}
                    </h4>
                  </Link>
                </article>
              ))}
            </div>
            </div>
          ) : (
            <p className="text-sm text-[#777D78]">Belum ada berita yang dipublikasikan.</p>
          )}
        </div>
      </section>

      {/* L. UMKM / PRODUK LOKAL */}
      <section className="bg-[#F7F6F0] py-16 lg:py-24 border-b border-[#252B28]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#376B4D]">
                Ekonomi Warga &amp; Produk Lokal
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#234B38] mt-2">
                Produk Lokal, Karya Masyarakat
              </h2>
            </div>
            <Link
              href="/umkm"
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-medium transition-colors whitespace-nowrap self-start md:self-auto"
            >
              <span>Jelajahi Produk Lokal</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {umkmProducts.length === 0 ? (
            <div className="bg-white border border-[#252B28]/10 rounded-xl p-8 text-center text-sm text-[#777D78]">
              Belum ada produk UMKM yang dipublikasikan.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {umkmProducts[0] && (
                <div className="lg:col-span-5">
                  <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#252B28]/10">
                    <MediaImage image={umkmProducts[0].image} className="w-full h-full" />
                  </div>
                  <p className="text-xs font-serif italic text-[#777D78] mt-2.5">
                    {umkmProducts[0].image.caption}
                  </p>
                </div>
              )}

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {umkmProducts.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white border border-[#252B28]/10 rounded-xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="text-xs font-medium text-[#376B4D]">{product.category}</div>
                      <h3 className="text-base font-bold text-[#234B38] mt-1">{product.name}</h3>
                      <p className="text-xs text-[#777D78] mt-0.5">
                        {product.businessNamePlaceholder}
                      </p>
                      <p className="text-sm text-[#252B28]/80 leading-relaxed mt-3">
                        {product.shortDescription}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#252B28]/10 text-xs text-[#777D78]">
                      {product.availabilityNote}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* M. GALERI */}
      <section className="bg-white py-16 lg:py-24 border-b border-[#252B28]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#376B4D]">
                Dokumentasi Visual Kalurahan
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#234B38] mt-2">
                Galeri Kalurahan
              </h2>
            </div>
            <Link
              href="/galeri"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#234B38] hover:text-[#376B4D] transition-colors whitespace-nowrap"
            >
              <span>Lihat Galeri</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {gallery.length === 0 ? (
            <div className="bg-[#F7F6F0] border border-[#252B28]/10 rounded-xl p-8 text-center text-sm text-[#777D78]">
              Belum ada foto dokumentasi yang dipublikasikan.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {gallery.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIdx(index)}
                  className="group text-left rounded-xl overflow-hidden border border-[#252B28]/10 bg-[#F7F6F0] focus-visible:ring-2 focus-visible:ring-[#376B4D] aspect-[4/3] relative"
                  aria-label={`Perbesar foto: ${photo.title}`}
                >
                  <MediaImage
                    image={photo.image}
                    className="w-full h-full"
                    imgClassName="group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#14291E]/90 via-[#14291E]/55 to-transparent p-4 sm:p-5 text-white">
                    <div className="text-[11px] text-[#A8BEA5] font-medium">{photo.category}</div>
                    <div className="text-sm sm:text-base font-semibold mt-0.5">{photo.title}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* N. CALL TO ACTION */}
      <section className="bg-[#EAECE2] py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#234B38]">
            Monggol, tempat tumbuhnya potensi dan kebersamaan.
          </h2>
          <p className="text-base sm:text-lg text-[#252B28]/80 mt-4 max-w-2xl mx-auto leading-relaxed">
            Jelajahi informasi, kenali masyarakat, dan temukan potensi Kalurahan Monggol.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3.5">
            <Link
              href="/profil"
              className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-sm font-semibold transition-colors"
            >
              <span>Jelajahi Kalurahan</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/umkm"
              className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-lg border border-[#234B38]/30 bg-white hover:bg-[#F7F6F0] text-[#234B38] text-sm font-semibold transition-colors"
            >
              <span>Produk Karya Warga</span>
            </Link>
          </div>
        </div>
      </section>

      <LightboxModal
        photos={gallery}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
};
