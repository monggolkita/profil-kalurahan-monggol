'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Compass,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  Sprout,
  Store,
  Users,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { AdminAuthGate } from '../admin/AdminAuthGate';
import { ToastBanner, type ToastMessage } from '../admin/components/ToastBanner';
import { GalleryModule } from '../admin/modules/GalleryModule';
import { InfographicsModule } from '../admin/modules/InfographicsModule';
import { NewsModule } from '../admin/modules/NewsModule';
import { OfficialsModule } from '../admin/modules/OfficialsModule';
import { OverviewModule, type AdminModuleKey } from '../admin/modules/OverviewModule';
import { PotentialsModule } from '../admin/modules/PotentialsModule';
import { ProfileModule } from '../admin/modules/ProfileModule';
import { TourismModule } from '../admin/modules/TourismModule';
import { UmkmModule } from '../admin/modules/UmkmModule';
import { UsersModule } from '../admin/modules/UsersModule';
import { VillageEmblem } from '../components/VillageEmblem';
import { useVillageData } from '../context/VillageDataContext';

const SIDEBAR_ITEMS: {
  key: AdminModuleKey;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { key: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { key: 'news', label: 'Berita & Pengumuman', icon: FileText },
  { key: 'gallery', label: 'Galeri Foto', icon: ImageIcon },
  { key: 'profile', label: 'Profil Kalurahan', icon: Landmark },
  { key: 'officials', label: 'Pemerintahan', icon: Users },
  { key: 'infographics', label: 'Infografis', icon: BarChart3 },
  { key: 'potentials', label: 'Potensi Kalurahan', icon: Sprout },
  { key: 'tourism', label: 'Wisata & Budaya', icon: Compass },
  { key: 'umkm', label: 'UMKM & Produk', icon: Store },
  { key: 'users', label: 'Akun Admin', icon: Shield },
];

export const AdminPage: React.FC = () => {
  const { authUser, authToken, logoutAdmin } = useVillageData();
  const [activeModule, setActiveModule] = useState<AdminModuleKey>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const navigateModule = useCallback((next: AdminModuleKey) => {
    setActiveModule(next);
    if (typeof window === 'undefined') return;
    const url = next === 'overview' ? '/admin' : `/admin?module=${next}`;
    const current = `${window.location.pathname}${window.location.search}`;
    if (current !== url) {
      window.history.pushState({ module: next }, '', url);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncFromUrl = () => {
      const mod = new URLSearchParams(window.location.search).get('module');
      if (mod && SIDEBAR_ITEMS.some((i) => i.key === mod)) {
        setActiveModule(mod as AdminModuleKey);
      } else {
        setActiveModule('overview');
      }
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!authUser || !authToken) {
    return <AdminAuthGate />;
  }

  const activeItem = SIDEBAR_ITEMS.find((i) => i.key === activeModule) || SIDEBAR_ITEMS[0];

  const renderModule = () => {
    switch (activeModule) {
      case 'overview':
        return <OverviewModule onNavigateModule={navigateModule} />;
      case 'news':
        return <NewsModule onToast={setToast} />;
      case 'gallery':
        return <GalleryModule onToast={setToast} />;
      case 'profile':
        return <ProfileModule onToast={setToast} />;
      case 'officials':
        return <OfficialsModule onToast={setToast} />;
      case 'infographics':
        return <InfographicsModule onToast={setToast} />;
      case 'potentials':
        return <PotentialsModule onToast={setToast} />;
      case 'tourism':
        return <TourismModule onToast={setToast} />;
      case 'umkm':
        return <UmkmModule onToast={setToast} />;
      case 'users':
        return <UsersModule onToast={setToast} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F0] flex">
      {/* Sidebar Desktop (Freeze / Fixed) */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 w-64 bg-[#234B38] text-[#F7F6F0] border-r border-white/10">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-white/10 shrink-0">
          <VillageEmblem className="w-8 h-8 shrink-0" inverted />
          <div className="min-w-0">
            <div className="text-sm font-bold text-white truncate">Admin Monggol</div>
            <div className="text-[11px] text-[#A8BEA5] truncate">Sistem Pengelolaan Konten</div>
          </div>
        </div>

        <nav className="flex-1 p-2.5 space-y-0.5 overflow-y-auto" aria-label="Menu Admin CMS">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => navigateModule(item.key)}
                className={`w-full flex items-center gap-3 px-3.5 py-2 min-h-[38px] rounded-lg text-sm font-medium transition-colors text-left ${
                  active
                    ? 'bg-white text-[#234B38] font-semibold'
                    : 'text-[#F7F6F0]/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-white/10 space-y-2.5 shrink-0">
          <div className="text-xs">
            <div className="font-semibold text-white truncate">{authUser.name}</div>
            <div className="text-[#A8BEA5] truncate">{authUser.email}</div>
          </div>
          <button
            type="button"
            onClick={() => void logoutAdmin()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 min-h-[38px] rounded-lg border border-white/20 text-xs font-semibold text-white hover:bg-white/10 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Keluar Dashboard</span>
          </button>
        </div>
      </aside>

      {/* Drawer Mobile / Tablet */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#252B28]/60"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-72 h-full bg-[#234B38] text-[#F7F6F0] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <VillageEmblem className="w-7 h-7" inverted />
                <span className="text-sm font-bold text-white">Admin Monggol</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-white hover:bg-white/10"
                aria-label="Tutup menu admin"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      navigateModule(item.key);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 min-h-[44px] rounded-lg text-sm font-medium text-left ${
                      active
                        ? 'bg-white text-[#234B38] font-semibold'
                        : 'text-[#F7F6F0]/85 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => void logoutAdmin()}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 min-h-[44px] rounded-lg border border-white/20 text-xs font-semibold text-white"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Area Konten Utama */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#252B28]/10 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 min-w-[40px] min-h-[40px] rounded-lg text-[#234B38] hover:bg-[#F7F6F0]"
              aria-label="Buka navigasi admin"
            >
              <Menu className="w-5 h-5" />
            </button>
            {activeModule !== 'overview' && (
              <button
                type="button"
                onClick={() => navigateModule('overview')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#234B38] hover:bg-[#F7F6F0] transition-colors shrink-0"
                title="Kembali ke Ringkasan"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Ringkasan</span>
              </button>
            )}
            <div className="text-sm font-medium text-[#777D78] truncate">
              Dashboard Admin <span className="mx-1">/</span>{' '}
              <span className="font-semibold text-[#234B38]">{activeItem.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg border border-[#252B28]/15 text-xs font-semibold text-[#234B38] hover:bg-[#F7F6F0] transition-colors whitespace-nowrap"
            >
              <span>Website Publik</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {renderModule()}
        </main>
      </div>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
};
