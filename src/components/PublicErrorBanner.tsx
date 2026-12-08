'use client';

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useVillageData } from '../context/VillageDataContext';

export const PublicErrorBanner: React.FC = () => {
  const { publicError, refreshPublic } = useVillageData();
  if (!publicError) return null;

  return (
    <div
      role="alert"
      className="bg-[#FEF2F2] border-b border-[#DC2626]/20 text-[#991B1B] px-4 sm:px-6 py-3"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs sm:text-sm">
        <div className="flex items-start sm:items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <span>{publicError}</span>
        </div>
        <button
          type="button"
          onClick={() => void refreshPublic()}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-lg border border-[#DC2626]/30 bg-white text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] transition-colors whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Muat Ulang</span>
        </button>
      </div>
    </div>
  );
};
