'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type MapTargetId = 'kantor' | 'wilayah';

export interface ResolvedMapPlace {
  id: MapTargetId;
  placeId: string;
  displayName: string;
  formattedAddress: string;
  location: { lat: number; lng: number };
  viewport?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  plusCode?: string;
  attributions?: Array<{ provider: string; providerURI: string }>;
}

interface GoogleMapsContextValue {
  apiKey: string;
  quotaExceeded: boolean;
  resolvedPlaces: Partial<Record<MapTargetId, ResolvedMapPlace>>;
  setResolvedPlaces: React.Dispatch<
    React.SetStateAction<Partial<Record<MapTargetId, ResolvedMapPlace>>>
  >;
}

const GoogleMapsContext = createContext<GoogleMapsContextValue>({
  apiKey: '',
  quotaExceeded: false,
  resolvedPlaces: {},
  setResolvedPlaces: () => undefined,
});

let isQuotaTrapInstalled = false;

function installGlobalMapsQuotaTrap() {
  if (typeof window === 'undefined' || isQuotaTrapInstalled) return;
  isQuotaTrapInstalled = true;

  const win = window as Window & { gm_authFailure?: () => void };
  const prevAuthFailure = win.gm_authFailure;
  win.gm_authFailure = () => {
    if (typeof prevAuthFailure === 'function') {
      try {
        prevAuthFailure();
      } catch {
        // Abaikan error handler sebelumnya
      }
    }
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };

  const origError = console.error;
  console.error = (...args: unknown[]) => {
    origError.apply(console, args);
    const msg = args
      .map((a) => (typeof a === 'string' ? a : a instanceof Error ? a.message : String(a)))
      .join(' ');
    if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  };
}

export function isMapsQuotaError(error: unknown): boolean {
  if (!error) return false;
  const errObj = error as { status?: unknown; code?: unknown; message?: unknown };
  const parts = [
    errObj.status !== undefined ? String(errObj.status) : '',
    errObj.code !== undefined ? String(errObj.code) : '',
    errObj.message !== undefined ? String(errObj.message) : '',
    error instanceof Error ? error.message : String(error),
  ].join(' ');

  return (
    parts.includes('RESOURCE_EXHAUSTED') ||
    parts.includes('OVER_QUERY_LIMIT') ||
    parts.includes('OverQuotaMapError') ||
    parts.includes('QuotaExceededError') ||
    /\b429\b/.test(parts)
  );
}

export const GoogleMapsShell: React.FC<{
  apiKey: string;
  children: React.ReactNode;
}> = ({ apiKey, children }) => {
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [resolvedPlaces, setResolvedPlaces] = useState<
    Partial<Record<MapTargetId, ResolvedMapPlace>>
  >({});

  useEffect(() => {
    installGlobalMapsQuotaTrap();
    const handleQuotaExceeded = () => {
      setQuotaExceeded(true);
    };
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  const effectiveKey =
    apiKey ||
    (typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '' : '');

  return (
    <GoogleMapsContext.Provider
      value={{
        apiKey: effectiveKey,
        quotaExceeded,
        resolvedPlaces,
        setResolvedPlaces,
      }}
    >
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      {children}
    </GoogleMapsContext.Provider>
  );
};

export function useGoogleMapsShell(): GoogleMapsContextValue {
  return useContext(GoogleMapsContext);
}
