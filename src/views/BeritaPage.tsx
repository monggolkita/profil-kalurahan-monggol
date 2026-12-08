'use client';

import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import Link from 'next/link';
import { MediaImage } from '../components/MediaImage';
import { PageHeader } from '../components/PageHeader';
import { useVillageData } from '../context/VillageDataContext';
import { formatPublishedDate } from '../lib/mediaUtils';
import type { NewsCategory } from '../types/village';

const CATEGORIES: ('Semua' | NewsCategory)[] = [
  'Semua',
  'Kemasyarakatan',
  'Pelayanan Publik',
  'Pertanian',
  'Budaya',
  'Pemerintahan',
];

export const BeritaPage: React.FC = () => {
  const { publicData } = useVillageData();
  const articles = publicData.news;
  const [category, setCategory] = useState<'Semua' | NewsCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      const matchCat = category === 'Semua' || a.category === category;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [articles, category, searchQuery]);

  return (
    <div className="bg-[#F7F6F0] min-h-[70vh]">
      <PageHeader
        eyebrow="Informasi Publik"
        title="Berita & Kabar Kalurahan"
        description="Liputan kegiatan warga, informasi pelayanan kalurahan, perkembangan pertanian, serta agenda budaya di Kalurahan Monggol."
        breadcrumbLabel="Berita"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* Kontrol Filter & Pencarian */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-[#252B28]/10">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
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

          <div className="relative w-full lg:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-[#777D78] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="news-filter-input" className="sr-only">
              Cari judul berita
            </label>
            <input
              id="news-filter-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul berita..."
              className="w-full pl-10 pr-4 py-2 min-h-[42px] bg-white border border-[#252B28]/15 rounded-lg text-sm text-[#252B28] placeholder-[#777D78] focus:border-[#376B4D] focus:outline-none"
            />
          </div>
        </div>

        {/* Daftar Berita */}
        {filtered.length === 0 ? (
          <div className="mt-10 bg-white border border-[#252B28]/10 rounded-xl p-10 text-center">
            <p className="text-base font-semibold text-[#234B38]">
              Tidak ditemukan berita yang sesuai filter.
            </p>
            <p className="text-sm text-[#777D78] mt-1">
              Coba pilih kategori lain atau hapus kata kunci pencarian.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('Semua');
                setSearchQuery('');
              }}
              className="mt-5 px-4 py-2 min-h-[40px] rounded-lg bg-[#234B38] text-white text-sm font-medium"
            >
              Atur Ulang Filter
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((article) => (
              <article
                key={article.id}
                className="bg-white border border-[#252B28]/10 rounded-xl overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <Link href={`/berita/${article.slug}`} className="block aspect-[4/3] overflow-hidden">
                    <MediaImage
                      image={article.image}
                      className="w-full h-full"
                      imgClassName="group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </Link>
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#777D78]">
                      <span className="font-semibold text-[#376B4D]">{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {formatPublishedDate(article.publishedTimestamp, article.publishedAt)}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-[#234B38] mt-2 leading-snug">
                      <Link
                        href={`/berita/${article.slug}`}
                        className="hover:underline underline-offset-4"
                      >
                        {article.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-[#777D78] leading-relaxed mt-2.5">
                      {article.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-[#252B28]/10 flex items-center justify-between text-xs text-[#777D78]">
                  <span>{article.readTime}</span>
                  <Link
                    href={`/berita/${article.slug}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#234B38] hover:text-[#376B4D]"
                  >
                    <span>Baca</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
