'use client';

import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastMessage {
  type: 'success' | 'error';
  text: string;
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const isSuccess = toast.type === 'success';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 max-w-md flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg ${
        isSuccess
          ? 'bg-white border-[#16A34A]/35 text-[#14532D]'
          : 'bg-white border-[#DC2626]/35 text-[#7F1D1D]'
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" aria-hidden="true" />
      ) : (
        <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0" aria-hidden="true" />
      )}
      <p className="text-sm font-medium">{toast.text}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="p-1 rounded-md text-[#777D78] hover:text-[#252B28] ml-1"
        aria-label="Tutup notifikasi"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
