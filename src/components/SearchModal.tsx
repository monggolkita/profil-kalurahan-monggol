'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useVillageData } from '../context/VillageDataContext';
import { villageRepository } from '../services/villageRepository';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SUGGESTED_QUERIES = ['Gotong royong', 'Singkong', 'Karawitan', 'Lurah', 'Pertanian'];

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const { publicData } = useVillageData();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const results = useMemo(
    () => villageRepository.searchInDatabase(publicData, query),
    [publicData, query]
  );

  if (!isOpen) return null;

  const handleSelect = (route: string) => {
    onClose();
    router.push(route);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#252B28]/60 backdrop-blur-[2px] px-4 pt-20 pb-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="search-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#FFFFFF] border border-[#252B28]/15 rounded-xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#252B28]/10">
          <Search className="w-5 h-5 text-[#376B4D] shrink-0" aria-hidden="true" />
          <label htmlFor="village-search-input" id="search-modal-title" className="sr-only">
            Cari informasi di Kalurahan Monggol
          </label>
          <input
            ref={inputRef}
            id="village-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari berita, potensi, UMKM, wisata, atau perangkat..."
            className="w-full bg-transparent text-[#252B28] placeholder-[#777D78] text-base focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-[#777D78] hover:text-[#252B28] hover:bg-[#F7F6F0] transition-colors"
            aria-label="Tutup pencarian"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-5">
          {!query.trim() ? (
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#777D78] mb-3">
                Topik Populer
              </p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_QUERIES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setQuery(item)}
                    className="px-3.5 py-2 text-sm text-[#234B38] bg-[#F7F6F0] hover:bg-[#A8BEA5]/30 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-base font-medium text-[#252B28]">
                Tidak ada hasil untuk &ldquo;{query}&rdquo;
              </p>
              <p className="text-sm text-[#777D78] mt-1">
                Coba kata kunci lain seperti pertanian, batik, gotong royong, atau carik.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#252B28]/10">
              {results.map((item) => (
                <button
                  key={`${item.type}-${item.id}`}
                  type="button"
                  onClick={() => handleSelect(item.route)}
                  className="w-full text-left py-3.5 px-2 hover:bg-[#F7F6F0] rounded-lg transition-colors flex items-center justify-between gap-4 group"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-[#376B4D] font-medium">
                      {item.type}
                    </div>
                    <div className="text-sm font-semibold text-[#252B28] truncate mt-0.5">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#777D78] truncate mt-0.5">
                      {item.subtitle}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#777D78] group-hover:text-[#234B38] shrink-0 transition-transform group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
