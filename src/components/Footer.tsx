'use client';

import React from 'react';
import Link from 'next/link';
import { useVillageData } from '../context/VillageDataContext';
import { VillageEmblem } from './VillageEmblem';

export const Footer: React.FC = () => {
  const { publicData } = useVillageData();
  const profile = publicData.profile;
  const officeAddress =
    profile.officeAddressPlaceholder?.trim() ||
    'Balai Kalurahan Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul';
  const serviceHours =
    profile.serviceHoursPlaceholder?.trim() ||
    'Senin – Kamis: 08.00 – 15.00 WIB · Jumat: 08.00 – 11.30 WIB';

  return (
    <footer className="bg-[#234B38] text-[#F7F6F0] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Kolom 1: Identitas Kalurahan */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <VillageEmblem className="w-10 h-10 shrink-0" inverted />
              <div>
                <div className="text-base font-bold tracking-tight text-white">
                  {profile.name}
                </div>
                <div className="text-xs text-[#A8BEA5]">
                  {profile.kapanewon} · {profile.kabupaten}
                </div>
              </div>
            </div>
            <p className="text-sm text-[#F7F6F0]/80 leading-relaxed mt-5 max-w-md">
              {profile.provinsi}. Portal informasi resmi Pemerintah Kalurahan Monggol untuk memperkenalkan profil wilayah, tata kelola pemerintahan, potensi lokal, dan kegiatan masyarakat.
            </p>
            <div className="mt-6 pt-5 border-t border-white/15 text-xs text-[#A8BEA5] space-y-1.5">
              <p>
                Alamat:{' '}
                <a
                  href="https://maps.app.goo.gl/snPB4KYcSjDpLDZq7?g_st=aw"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F7F6F0]/90 hover:text-white underline underline-offset-2 transition-colors"
                >
                  {officeAddress}
                </a>
              </p>
              <p>Jam Layanan: {serviceHours}</p>
            </div>
          </div>

          {/* Kolom 2: Navigasi Cepat */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A8BEA5] mb-4">
              Navigasi Portal
            </h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-[#F7F6F0]/85 hover:text-white transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/profil" className="text-[#F7F6F0]/85 hover:text-white transition-colors">
                  Profil Kalurahan
                </Link>
              </li>
              <li>
                <Link href="/pemerintahan" className="text-[#F7F6F0]/85 hover:text-white transition-colors">
                  Pemerintahan
                </Link>
              </li>
              <li>
                <Link href="/infografis" className="text-[#F7F6F0]/85 hover:text-white transition-colors">
                  Infografis
                </Link>
              </li>
              <li>
                <Link href="/potensi" className="text-[#F7F6F0]/85 hover:text-white transition-colors">
                  Potensi Kalurahan
                </Link>
              </li>
              <li>
                <Link href="/wisata" className="text-[#F7F6F0]/85 hover:text-white transition-colors">
                  Wisata &amp; Budaya
                </Link>
              </li>
              <li>
                <Link href="/berita" className="text-[#F7F6F0]/85 hover:text-white transition-colors">
                  Berita
                </Link>
              </li>
              <li>
                <Link href="/umkm" className="text-[#F7F6F0]/85 hover:text-white transition-colors">
                  Produk UMKM
                </Link>
              </li>
              <li>
                <Link href="/galeri" className="text-[#F7F6F0]/85 hover:text-white transition-colors">
                  Galeri Foto
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Kontak & Kanal Resmi */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A8BEA5] mb-4">
              Kontak &amp; Kanal Resmi
            </h3>
            <div className="text-sm text-[#F7F6F0]/85 space-y-2">
              <p>Telepon: {profile.contactPlaceholder.phone || '—'}</p>
              <p>Surel: {profile.contactPlaceholder.email || '—'}</p>
            </div>
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A8BEA5] mb-2">
                Kanal Informasi
              </p>
              <div className="flex flex-col gap-1.5 text-xs text-[#F7F6F0]/80">
                <span>Instagram · @kalurahanmonggol</span>
                <span>YouTube · Kalurahan Monggol</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#A8BEA5]">
          <p>
            &copy; {new Date().getFullYear()} {profile.name}, {profile.kapanewon}, {profile.kabupaten}.
          </p>
          <p className="font-medium text-[#D6E3D4]">
            KKN-T K9 Universitas Duta Bangsa Surakarta
          </p>
        </div>
      </div>
    </footer>
  );
};
