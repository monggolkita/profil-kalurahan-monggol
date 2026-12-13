'use client';

import React, { useMemo, useState } from 'react';
import { MapPin, Phone, X } from 'lucide-react';
import { MediaImage } from '../components/MediaImage';
import { PageHeader } from '../components/PageHeader';
import { useVillageData } from '../context/VillageDataContext';
import type { UmkmProduct } from '../types/village';

const CATEGORIES: ('Semua' | UmkmProduct['category'])[] = [
  'Semua',
  'Pangan Olahan',
  'Kerajinan',
  'Wastra & Batik',
  'Hasil Bumi',
];

export const UmkmPage: React.FC = () => {
  const { publicData } = useVillageData();
  const products = publicData.umkmProducts;
  const padukuhanMap = useMemo(() => {
    const map = new Map<string, string>();
    publicData.infographics.padukuhanList.forEach((p) => {
      map.set(p.id, p.namePlaceholder);
      if (p.slug) map.set(p.slug, p.namePlaceholder);
    });
    return map;
  }, [publicData.infographics.padukuhanList]);
  const [category, setCategory] = useState<'Semua' | UmkmProduct['category']>('Semua');
  const [selectedProduct, setSelectedProduct] = useState<UmkmProduct | null>(null);

  const filtered = useMemo(() => {
    if (category === 'Semua') return products;
    return products.filter((p) => p.category === category);
  }, [products, category]);

  return (
    <div className="bg-[#F7F6F0] min-h-[70vh]">
      <PageHeader
        eyebrow="Ekonomi Kerakyatan"
        title="UMKM & Produk Lokal"
        description="Etalase informasi karya pelaku usaha mikro, kelompok wanita tani, serta perajin masyarakat Kalurahan Monggol."
        breadcrumbLabel="UMKM & Produk Lokal"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="flex flex-wrap gap-2 pb-8 border-b border-[#252B28]/10">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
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

        {filtered.length === 0 ? (
          <div className="mt-10 bg-white border border-[#252B28]/10 rounded-xl p-10 text-center text-sm text-[#777D78]">
            Belum ada produk UMKM yang dipublikasikan pada kategori ini.
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((product) => (
              <article
                key={product.id}
                className="bg-white border border-[#252B28]/10 rounded-xl overflow-hidden flex flex-col sm:flex-row"
              >
                <div className="sm:w-52 aspect-[4/3] sm:aspect-auto shrink-0">
                  <MediaImage image={product.image} className="w-full h-full" />
                </div>

                <div className="p-6 flex flex-col justify-between flex-1">
                  <div>
                    <div className="text-xs font-semibold text-[#376B4D]">
                      {product.category}
                      {product.padukuhanId && padukuhanMap.get(product.padukuhanId)
                        ? ` · ${padukuhanMap.get(product.padukuhanId)}`
                        : ''}
                    </div>
                    <h2 className="text-lg font-bold text-[#234B38] mt-1">{product.name}</h2>
                    <p className="text-xs text-[#777D78] mt-0.5">{product.businessNamePlaceholder}</p>
                    <p className="text-sm text-[#252B28]/80 leading-relaxed mt-3">
                      {product.shortDescription}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#252B28]/10 flex items-center justify-between gap-3">
                    <span className="text-xs text-[#777D78] truncate">
                      {product.locationAddress || product.availabilityNote}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="px-3.5 py-2 min-h-[38px] rounded-lg bg-[#F7F6F0] hover:bg-[#234B38] text-[#234B38] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      Detail Produk
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 bg-[#252B28]/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="umkm-modal-title"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-white rounded-xl max-w-xl w-full overflow-hidden shadow-xl border border-[#252B28]/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[16/9] relative">
              <MediaImage image={selectedProduct.image} className="w-full h-full" />
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="absolute top-3 right-3 p-2 min-w-[40px] min-h-[40px] rounded-lg bg-[#252B28]/75 text-white hover:bg-[#234B38] transition-colors inline-flex items-center justify-center"
                aria-label="Tutup detail produk"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-7">
              <div className="text-xs font-semibold text-[#376B4D]">
                {selectedProduct.category} · {selectedProduct.businessNamePlaceholder}
              </div>
              <h3 id="umkm-modal-title" className="text-xl font-bold text-[#234B38] mt-1">
                {selectedProduct.name}
              </h3>
              <p className="text-sm text-[#252B28]/85 leading-relaxed mt-3">
                {selectedProduct.story}
              </p>

              <div className="mt-5 p-4 rounded-lg bg-[#F7F6F0] space-y-2 text-xs text-[#777D78]">
                {selectedProduct.contactInfo && (
                  <div className="flex items-center gap-2 text-[#252B28]">
                    <Phone className="w-3.5 h-3.5 text-[#376B4D] shrink-0" aria-hidden="true" />
                    <span>{selectedProduct.contactInfo}</span>
                  </div>
                )}
                {selectedProduct.padukuhanId && padukuhanMap.get(selectedProduct.padukuhanId) && (
                  <div className="flex items-center gap-2 text-[#252B28]">
                    <MapPin className="w-3.5 h-3.5 text-[#376B4D] shrink-0" aria-hidden="true" />
                    <span>Asal: {padukuhanMap.get(selectedProduct.padukuhanId)}</span>
                  </div>
                )}
                {selectedProduct.locationAddress && (
                  <div className="flex items-center gap-2 text-[#252B28]">
                    <MapPin className="w-3.5 h-3.5 text-[#376B4D] shrink-0" aria-hidden="true" />
                    <span>{selectedProduct.locationAddress}</span>
                  </div>
                )}
                <div className="pt-1">
                  <span className="font-semibold text-[#234B38]">Ketersediaan:</span>{' '}
                  {selectedProduct.availabilityNote}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
