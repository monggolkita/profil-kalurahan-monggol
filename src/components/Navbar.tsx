'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Search, X } from 'lucide-react';
import { VillageEmblem } from './VillageEmblem';
import { SearchModal } from './SearchModal';

const NAV_ITEMS = [
  { href: '/', label: 'Beranda' },
  { href: '/profil', label: 'Profil Kalurahan' },
  { href: '/pemerintahan', label: 'Pemerintahan' },
  { href: '/infografis', label: 'Infografis' },
  { href: '/potensi', label: 'Potensi Kalurahan' },
  { href: '/wisata', label: 'Wisata' },
  { href: '/berita', label: 'Berita' },
  { href: '/galeri', label: 'Galeri' },
];

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const isRouteActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <>
      <header className="sticky top-0 z-40 h-16 bg-[#F7F6F0]/95 backdrop-blur-sm border-b border-[#252B28]/10">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          {/* Zona 1: Logo (ke Admin) & Wordmark (ke Beranda) */}
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <Link
              href="/admin"
              className="inline-flex items-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#376B4D] transition-transform hover:scale-105"
              onClick={() => setMobileOpen(false)}
              aria-label="Masuk ke Dashboard Admin"
              title="Dashboard Admin"
            >
              <VillageEmblem className="w-8 h-8 shrink-0" />
            </Link>
            <Link
              href="/"
              className="text-sm sm:text-base font-bold tracking-tight text-[#234B38] whitespace-nowrap hover:text-[#376B4D] transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              KALURAHAN MONGGOL
            </Link>
          </div>

          {/* Zona 2: Navigasi Utama Desktop */}
          <nav
            className="hidden xl:flex items-center gap-5 text-[13px] font-medium text-[#252B28]/80"
            aria-label="Navigasi Utama"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = isRouteActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                    isActive
                      ? 'text-[#234B38] font-semibold border-[#376B4D]'
                      : 'border-transparent hover:text-[#234B38] hover:border-[#A8BEA5]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zona 3: Aksi Pencarian & Menu Mobile */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#252B28]/15 bg-white text-xs font-medium text-[#252B28] hover:border-[#376B4D] hover:text-[#234B38] transition-colors whitespace-nowrap shrink-0"
              aria-label="Buka pencarian konten kalurahan"
            >
              <Search className="w-3.5 h-3.5 text-[#376B4D]" aria-hidden="true" />
              <span>Cari</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="xl:hidden inline-flex items-center justify-center p-2 min-w-[44px] min-h-[44px] rounded-lg text-[#234B38] hover:bg-[#234B38]/5 transition-colors"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Drawer Navigasi Mobile & Tablet */}
        {mobileOpen && (
          <div className="xl:hidden bg-[#F7F6F0] border-b border-[#252B28]/15 shadow-lg">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
              <p className="text-xs text-[#777D78] pb-3 border-b border-[#252B28]/10">
                Kapanewon Saptosari · Kabupaten Gunungkidul
              </p>
              <nav className="grid grid-cols-1 sm:grid-cols-2 gap-1 py-3" aria-label="Navigasi Mobile">
                {NAV_ITEMS.map((item) => {
                  const isActive = isRouteActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`px-3 py-3 min-h-[44px] flex items-center rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#234B38] text-white'
                          : 'text-[#252B28] hover:bg-[#A8BEA5]/25'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <Link
                  href="/umkm"
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-3 min-h-[44px] flex items-center rounded-lg text-sm font-medium transition-colors ${
                    isRouteActive('/umkm')
                      ? 'bg-[#234B38] text-white'
                      : 'text-[#252B28] hover:bg-[#A8BEA5]/25'
                  }`}
                >
                  Produk Lokal &amp; UMKM
                </Link>
              </nav>
            </div>
          </div>
        )}
      </header>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};
