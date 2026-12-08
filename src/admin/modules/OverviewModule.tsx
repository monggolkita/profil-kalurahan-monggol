'use client';

import React from 'react';
import {
  ArrowRight,
  BarChart3,
  Compass,
  FileText,
  Image as ImageIcon,
  Landmark,
  Shield,
  Sprout,
  Store,
  Users,
} from 'lucide-react';
import { useVillageData } from '../../context/VillageDataContext';
import { formatPublishedDate } from '../../lib/mediaUtils';

export type AdminModuleKey =
  | 'overview'
  | 'news'
  | 'gallery'
  | 'profile'
  | 'officials'
  | 'infographics'
  | 'potentials'
  | 'tourism'
  | 'umkm'
  | 'users';

interface OverviewModuleProps {
  onNavigateModule: (mod: AdminModuleKey) => void;
}

function countPublishState<T extends { status?: string; isPrototype?: boolean }>(items: T[]) {
  const published = items.filter((item) => item.status === 'published' && !item.isPrototype).length;
  const draft = items.length - published;
  return { published, draft };
}

export const OverviewModule: React.FC<OverviewModuleProps> = ({ onNavigateModule }) => {
  const { adminData, adminUsers, authStatus } = useVillageData();

  const newsCount = countPublishState(adminData.news);
  const galleryCount = countPublishState(adminData.galleryPhotos);
  const officialsCount = countPublishState(adminData.officials);
  const umkmCount = countPublishState(adminData.umkmProducts);
  const potentialsCount = countPublishState(adminData.potentials);
  const tourismCount = countPublishState(adminData.tourismSpots);
  const activeAdminsCount = adminUsers.filter((u) => u.isActive !== false).length;

  const summaryCards: {
    key: AdminModuleKey;
    label: string;
    value: string;
    detail: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    {
      key: 'news',
      label: 'Berita & Pengumuman',
      value: `${adminData.news.length}`,
      detail: `${newsCount.published} terbit · ${newsCount.draft} draf`,
      icon: FileText,
    },
    {
      key: 'gallery',
      label: 'Galeri Dokumentasi',
      value: `${adminData.galleryPhotos.length}`,
      detail: `${galleryCount.published} terbit · ${galleryCount.draft} draf`,
      icon: ImageIcon,
    },
    {
      key: 'officials',
      label: 'Perangkat Kalurahan',
      value: `${adminData.officials.length}`,
      detail: `${officialsCount.published} terbit · ${officialsCount.draft} draf`,
      icon: Users,
    },
    {
      key: 'umkm',
      label: 'UMKM & Produk Lokal',
      value: `${adminData.umkmProducts.length}`,
      detail: `${umkmCount.published} terbit · ${umkmCount.draft} draf`,
      icon: Store,
    },
  ];

  const secondaryModules: {
    key: AdminModuleKey;
    title: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    {
      key: 'profile',
      title: 'Profil Kalurahan',
      subtitle: `${
        adminData.profile.isPublished
          ? 'Dipublikasikan di portal'
          : 'Masih berstatus Draf / disembunyikan'
      } · Sejarah, visi misi, geografis & sambutan Lurah.`,
      icon: Landmark,
    },
    {
      key: 'infographics',
      title: 'Infografis & Statistik',
      subtitle: `${adminData.infographics.summaryStats.length} indikator utama & ${adminData.infographics.padukuhanList.length} padukuhan.`,
      icon: BarChart3,
    },
    {
      key: 'potentials',
      title: 'Potensi Kalurahan',
      subtitle: `${adminData.potentials.length} entri (${potentialsCount.published} terbit · ${potentialsCount.draft} draf).`,
      icon: Sprout,
    },
    {
      key: 'tourism',
      title: 'Wisata & Budaya',
      subtitle: `${adminData.tourismSpots.length} lokasi (${tourismCount.published} terbit · ${tourismCount.draft} draf).`,
      icon: Compass,
    },
    {
      key: 'users',
      title: 'Akun Admin',
      subtitle: `${activeAdminsCount} akun admin aktif · Kelola akses pengelola CMS Kalurahan Monggol.`,
      icon: Shield,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-[#234B38]">Ringkasan Pengelolaan Konten</h2>
        <p className="text-sm text-[#777D78] mt-1">
          Setiap konten berstatus Dipublikasikan tampil pada halaman publik Kalurahan Monggol.
        </p>
      </div>

      {/* Kartu Ringkasan Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => onNavigateModule(card.key)}
              className="text-left bg-white border border-[#252B28]/10 hover:border-[#376B4D] rounded-xl p-5 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#777D78]">{card.label}</span>
                <Icon className="w-4 h-4 text-[#376B4D]" aria-hidden="true" />
              </div>
              <div className="text-3xl font-bold text-[#234B38] tabular-nums mt-2">
                {card.value}
              </div>
              <div className="text-xs text-[#777D78] mt-1.5 flex items-center justify-between">
                <span>{card.detail}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#376B4D] opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Akses Cepat Modul Lainnya */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-[#777D78] mb-3">
          Modul Pengelolaan Lainnya
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {secondaryModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.key}
                type="button"
                onClick={() => onNavigateModule(mod.key)}
                className="text-left bg-white border border-[#252B28]/10 hover:border-[#376B4D] rounded-xl p-5 flex items-start gap-4 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-[#F7F6F0] text-[#234B38] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-base font-bold text-[#234B38]">{mod.title}</div>
                  <p className="text-xs text-[#777D78] mt-1">{mod.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Berita & Pengumuman Terbaru */}
      <div className="bg-white border border-[#252B28]/10 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#252B28]/10 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#234B38]">
              Berita &amp; Pengumuman Terbaru
            </h3>
            <p className="text-xs text-[#777D78]">
              Artikel berstatus Draf tidak ditampilkan di halaman publik sampai diterbitkan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateModule('news')}
            className="px-3.5 py-2 rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Kelola Berita
          </button>
        </div>

        <div className="divide-y divide-[#252B28]/10">
          {adminData.news.length === 0 ? (
            <div className="px-5 py-6 text-xs text-[#777D78]">
              Belum ada berita tersimpan di CMS.
            </div>
          ) : (
            adminData.news.slice(0, 5).map((item) => {
              const isLive = item.status === 'published' && !item.isPrototype;
              return (
                <div
                  key={item.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#F7F6F0]/60 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#252B28] truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#777D78] mt-0.5">
                      {item.kind} · {item.category} ·{' '}
                      {formatPublishedDate(item.publishedTimestamp, item.publishedAt)}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-md self-start sm:self-auto shrink-0 ${
                      isLive
                        ? 'bg-[#16A34A]/10 text-[#15803D]'
                        : 'bg-[#D97706]/10 text-[#B45309]'
                    }`}
                  >
                    {isLive
                      ? 'Dipublikasikan'
                      : item.status === 'published' && item.isPrototype
                        ? 'Tersembunyi'
                        : 'Draf'}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Status Infrastruktur Serah Terima */}
      <div className="bg-[#EAECE2] border border-[#252B28]/10 rounded-xl p-5 text-xs text-[#252B28]/85 space-y-1.5">
        <div className="font-bold text-[#234B38]">
          Informasi Kesiapan Sistem (Serah Terima KKN)
        </div>
        <p>
          Mode Basis Data:{' '}
          <span className="font-semibold">
            {authStatus.supabaseConfigured
              ? 'Supabase PostgreSQL + Row Level Security + Public Views Aktif'
              : 'Penyimpanan Lokal (Skema SQL Supabase tersedia di /supabase/schema.sql)'}
          </span>
        </p>
        <p>
          Mode Media:{' '}
          <span className="font-semibold">
            {authStatus.cloudinaryConfigured
              ? 'Cloudinary Terhubung (Signed Server Upload)'
              : 'Penyimpanan Media Server Lokal (Siap dialihkan ke Cloudinary via env)'}
          </span>
        </p>
      </div>
    </div>
  );
};
