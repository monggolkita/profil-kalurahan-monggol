'use client';

import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Share2 } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { MediaImage } from '../components/MediaImage';
import { useVillageData } from '../context/VillageDataContext';
import { formatPublishedDate } from '../lib/mediaUtils';

export const BeritaDetailPage: React.FC<{ slug?: string }> = ({ slug: propSlug }) => {
  const params = useParams<{ slug?: string | string[] }>();
  const rawSlug = propSlug ?? (Array.isArray(params?.slug) ? params.slug[0] : params?.slug);
  const slug = rawSlug ? decodeURIComponent(rawSlug) : undefined;
  const { publicData } = useVillageData();
  const allNews = publicData.news;
  const article = slug ? allNews.find((a) => a.slug === slug) : undefined;
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (!article) {
    return (
      <div className="bg-[#F7F6F0] min-h-[70vh] py-20 px-4">
        <div className="max-w-xl mx-auto bg-white border border-[#252B28]/10 rounded-xl p-8 text-center">
          <h1 className="text-2xl font-bold text-[#234B38]">Artikel Tidak Ditemukan</h1>
          <p className="text-sm text-[#777D78] mt-2">
            Tautan berita yang Anda tuju tidak tersedia atau sudah dipindahkan.
          </p>
          <Link
            href="/berita"
            className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#234B38] text-white text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Daftar Berita</span>
          </Link>
        </div>
      </div>
    );
  }

  const related = allNews.filter((a) => a.id !== article.id).slice(0, 3);

  return (
    <div className="bg-[#F7F6F0] min-h-[70vh]">
      {/* Bilah Progres Membaca */}
      <div className="fixed top-16 left-0 right-0 h-0.5 bg-transparent z-30 pointer-events-none">
        <div
          className="h-full bg-[#376B4D] transition-all duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <Link
          href="/berita"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#376B4D] hover:text-[#234B38] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Berita</span>
        </Link>

        <header className="mt-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#777D78]">
            <span className="font-semibold text-[#376B4D]">{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>{formatPublishedDate(article.publishedTimestamp, article.publishedAt)}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readTime}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#234B38] mt-3 leading-tight">
            {article.title}
          </h1>

          <div className="mt-5 pt-4 border-t border-[#252B28]/10 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#777D78]">
              Ditulis oleh <span className="font-medium text-[#252B28]">{article.authorPlaceholder}</span>
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#252B28]/15 bg-white text-xs font-medium text-[#252B28] hover:border-[#376B4D] transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#376B4D]" aria-hidden="true" />
                  <span>Tautan Disalin</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-[#376B4D]" aria-hidden="true" />
                  <span>Salin Tautan</span>
                </>
              )}
            </button>
          </div>
        </header>

        <figure className="mt-8">
          <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#252B28]/10">
            <MediaImage image={article.image} className="w-full h-full" priority />
          </div>
          {article.image.caption && (
            <figcaption className="text-xs font-serif italic text-[#777D78] mt-2.5">
              {article.image.caption}
            </figcaption>
          )}
        </figure>

        {/* Isi Artikel (Ukuran Kolom Baca Optimal) */}
        <div className="mt-8 bg-white border border-[#252B28]/10 rounded-xl p-6 sm:p-10">
          <div className="max-w-prose mx-auto space-y-5 text-base text-[#252B28]/90 leading-relaxed">
            <p className="font-medium text-[#234B38] text-lg leading-relaxed">
              {article.excerpt}
            </p>
            <div className="h-[1px] bg-[#252B28]/10" />
            {article.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>

        {/* Berita Terkait */}
        <section className="mt-14 pt-10 border-t border-[#252B28]/10">
          <h2 className="text-xl font-bold text-[#234B38] mb-5">Berita Lainnya</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/berita/${item.slug}`}
                className="bg-white border border-[#252B28]/10 rounded-xl p-5 hover:border-[#376B4D] transition-colors"
              >
                <div className="text-xs font-medium text-[#376B4D]">
                  {item.category} · {formatPublishedDate(item.publishedTimestamp, item.publishedAt)}
                </div>
                <h3 className="text-sm font-bold text-[#234B38] mt-1.5 leading-snug">
                  {item.title}
                </h3>
              </Link>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
};
