'use client';

import React from 'react';
import type { PublishStatus } from '../../types/village';

interface PublishFormControlsProps {
  status: PublishStatus;
  isPrototype: boolean;
  onStatusChange: (next: PublishStatus) => void;
  onPrototypeChange: (next: boolean) => void;
}

export const PublishFormControls: React.FC<PublishFormControlsProps> = ({
  status,
  isPrototype,
  onStatusChange,
  onPrototypeChange,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-[#F7F6F0] border border-[#252B28]/10">
      <div>
        <label className="block text-xs font-semibold text-[#234B38] mb-1">
          Status Publikasi
        </label>
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value as PublishStatus)}
          className="w-full px-3 py-2 bg-white border border-[#252B28]/15 rounded-lg text-sm focus:border-[#376B4D] focus:outline-none"
        >
          <option value="draft">Draf (Hanya di CMS)</option>
          <option value="published">Dipublikasikan (Tampil di Portal Publik)</option>
        </select>
      </div>

      <div className="flex flex-col justify-center">
        <label className="inline-flex items-start gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isPrototype}
            onChange={(e) => onPrototypeChange(e.target.checked)}
            className="mt-1 w-4 h-4 accent-[#234B38] rounded"
          />
          <span>
            <span className="block text-xs font-semibold text-[#234B38]">
              Sembunyikan Sementara dari Portal Publik
            </span>
            <span className="block text-[11px] text-[#777D78]">
              Konten yang disembunyikan tidak akan tampil di website publik meskipun berstatus Dipublikasikan.
            </span>
          </span>
        </label>
      </div>
    </div>
  );
};

interface StatusPillActionProps {
  status?: PublishStatus;
  isPrototype?: boolean;
  disabled?: boolean;
  onTogglePublish: () => void;
}

export const StatusPillAction: React.FC<StatusPillActionProps> = ({
  status = 'draft',
  isPrototype = false,
  disabled = false,
  onTogglePublish,
}) => {
  const isLive = status === 'published' && !isPrototype;
  return (
    <div className="inline-flex items-center gap-1.5 flex-wrap">
      <button
        type="button"
        disabled={disabled}
        onClick={onTogglePublish}
        title={
          status === 'published'
            ? 'Klik untuk menarik ke Draf'
            : 'Klik untuk menerbitkan ke portal publik'
        }
        className={`text-[11px] font-semibold px-2.5 py-1 rounded-md transition-colors disabled:opacity-50 ${
          isLive
            ? 'bg-[#16A34A]/10 text-[#15803D] hover:bg-[#16A34A]/20'
            : status === 'published' && isPrototype
              ? 'bg-[#2563EB]/10 text-[#1D4ED8] hover:bg-[#2563EB]/20'
              : 'bg-[#D97706]/10 text-[#B45309] hover:bg-[#D97706]/20'
        }`}
      >
        {isLive
          ? 'Dipublikasikan'
          : status === 'published' && isPrototype
            ? 'Tersembunyi'
            : 'Draf'}
      </button>
    </div>
  );
};
