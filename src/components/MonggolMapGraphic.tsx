'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Building2,
  CornerUpRight,
  ExternalLink,
  Layers,
  Loader2,
  Map as MapIcon,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import {
  isMapsQuotaError,
  type MapTargetId,
  type ResolvedMapPlace,
  useGoogleMapsShell,
} from './GoogleMapsShell';

interface MapTargetConfig {
  id: MapTargetId;
  shortLabel: string;
  label: string;
  subtitle: string;
  searchQuery: string;
  mapsUrl: string;
  directionsUrl: string;
  defaultZoom: number;
}

export const BALAI_KALURAHAN_MAPS_URL = 'https://maps.app.goo.gl/snPB4KYcSjDpLDZq7?g_st=aw';
export const WILAYAH_MONGGOL_MAPS_URL = 'https://maps.app.goo.gl/EDWWFvb8j7kE52Me6';

const MAP_TARGETS: Record<MapTargetId, MapTargetConfig> = {
  wilayah: {
    id: 'wilayah',
    shortLabel: 'Wilayah Kalurahan',
    label: 'Kalurahan Monggol',
    subtitle: 'Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul, Daerah Istimewa Yogyakarta',
    searchQuery: 'Monggol, Saptosari, Gunungkidul, Daerah Istimewa Yogyakarta',
    mapsUrl: WILAYAH_MONGGOL_MAPS_URL,
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=Monggol%2C+Saptosari%2C+Gunungkidul',
    defaultZoom: 14,
  },
  kantor: {
    id: 'kantor',
    shortLabel: 'Balai Kalurahan',
    label: 'Balai Kalurahan Monggol',
    subtitle: 'Balai Kalurahan Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul',
    searchQuery: 'Balai Desa Monggol, Saptosari, Gunungkidul',
    mapsUrl: BALAI_KALURAHAN_MAPS_URL,
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=Balai+Desa+Monggol%2C+Saptosari%2C+Gunungkidul',
    defaultZoom: 16,
  },
};

const TARGET_ORDER: MapTargetId[] = ['wilayah', 'kantor'];

// Module-level session deduplication so React StrictMode & route transitions never re-query redundantly
let inFlightPlacesPromise: Promise<{
  places: Partial<Record<MapTargetId, ResolvedMapPlace>>;
  quotaHit: boolean;
  errorMessage: string | null;
}> | null = null;
let hasAttemptedFetch = false;

function serializeViewport(
  vp?: {
    toJSON: () => { north: number; south: number; east: number; west: number };
  } | null
): ResolvedMapPlace['viewport'] | undefined {
  if (!vp) return undefined;
  const json = vp.toJSON();
  return {
    north: json.north,
    south: json.south,
    east: json.east,
    west: json.west,
  };
}

interface TargetMarkerProps {
  config: MapTargetConfig;
  place: ResolvedMapPlace;
  isSelected: boolean;
  onSelect: () => void;
}

const TargetMarker: React.FC<TargetMarkerProps> = ({
  config,
  place,
  isSelected,
  onSelect,
}) => {
  const [markerRef] = useAdvancedMarkerRef();

  return (
    <AdvancedMarker
      ref={markerRef}
      position={place.location}
      title={place.displayName || config.label}
      zIndex={isSelected ? 100 : 10}
      onClick={onSelect}
    >
      <Pin
        background={isSelected ? '#D93025' : '#234B38'}
        borderColor={isSelected ? '#A50E0E' : '#163124'}
        glyphColor="#FFFFFF"
        scale={isSelected ? 1.15 : 0.95}
      />
    </AdvancedMarker>
  );
};

interface MonggolMapInnerProps {
  selectedId: MapTargetId;
  onSelectTarget: (id: MapTargetId) => void;
  mapType: 'roadmap' | 'hybrid';
  onToggleMapType: () => void;
}

const MonggolMapInner: React.FC<MonggolMapInnerProps> = ({
  selectedId,
  onSelectTarget,
  mapType,
  onToggleMapType,
}) => {
  const { resolvedPlaces, setResolvedPlaces } = useGoogleMapsShell();
  const loadingStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');
  const map = useMap();

  const [isFetchingPlaces, setIsFetchingPlaces] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);
  const lastFocusedKeyRef = useRef<string | null>(null);

  const placesReady = Boolean(placesLib);
  const hasAnyResolved = Boolean(resolvedPlaces.wilayah || resolvedPlaces.kantor);

  useEffect(() => {
    if (!placesReady || !placesLib) return;
    if (resolvedPlaces.wilayah && resolvedPlaces.kantor) return;
    if (hasAttemptedFetch && !inFlightPlacesPromise) return;

    let cancelled = false;
    hasAttemptedFetch = true;
    setIsFetchingPlaces(true);
    setFetchError(null);

    if (!inFlightPlacesPromise) {
      const PlaceClass = placesLib.Place;
      inFlightPlacesPromise = (async () => {
        const nextMap: Partial<Record<MapTargetId, ResolvedMapPlace>> = {};
        let quotaHit = false;
        let firstError: string | null = null;

        const entries = await Promise.allSettled(
          TARGET_ORDER.map(async (targetId) => {
            const cfg = MAP_TARGETS[targetId];
            const { places } = await PlaceClass.searchByText({
              textQuery: cfg.searchQuery,
              fields: ['id', 'displayName', 'formattedAddress', 'location', 'viewport', 'plusCode'],
              language: 'id',
              region: 'id',
              maxResultCount: 1,
              internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
            });
            const match = places?.[0];
            if (!match || !match.location) return null;
            const resolved: ResolvedMapPlace = {
              id: targetId,
              placeId: match.id || '',
              displayName: match.displayName || cfg.label,
              formattedAddress: match.formattedAddress || '',
              location: {
                lat: match.location.lat(),
                lng: match.location.lng(),
              },
              viewport: serializeViewport(match.viewport),
              plusCode: match.plusCode?.globalCode || match.plusCode?.compoundCode || undefined,
              attributions: match.attributions?.map((a) => ({
                provider: a.provider,
                providerURI: a.providerURI,
              })),
            };
            return resolved;
          })
        );

        entries.forEach((entry, idx) => {
          const targetId = TARGET_ORDER[idx];
          if (entry.status === 'fulfilled' && entry.value) {
            nextMap[targetId] = entry.value;
          } else if (entry.status === 'rejected') {
            if (isMapsQuotaError(entry.reason)) {
              quotaHit = true;
            }
            if (!firstError) {
              firstError =
                entry.reason instanceof Error
                  ? entry.reason.message
                  : 'Gagal memuat data lokasi dari Google Maps.';
            }
          }
        });

        return { places: nextMap, quotaHit, errorMessage: firstError };
      })();
    }

    inFlightPlacesPromise
      .then(({ places, quotaHit, errorMessage }) => {
        if (quotaHit) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (cancelled) return;
        if (Object.keys(places).length > 0) {
          setResolvedPlaces((prev) => ({ ...prev, ...places }));
        } else if (errorMessage) {
          setFetchError(errorMessage);
        } else {
          setFetchError('Lokasi tidak ditemukan melalui Google Maps.');
        }
      })
      .catch((err: unknown) => {
        if (isMapsQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (!cancelled) {
          setFetchError(
            err instanceof Error ? err.message : 'Terjadi kendala saat memuat peta lokasi.'
          );
        }
      })
      .finally(() => {
        inFlightPlacesPromise = null;
        if (!cancelled) {
          setIsFetchingPlaces(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    placesReady,
    placesLib,
    retryNonce,
    resolvedPlaces.kantor,
    resolvedPlaces.wilayah,
    setResolvedPlaces,
  ]);

  const activePlace = resolvedPlaces[selectedId] || resolvedPlaces.wilayah || resolvedPlaces.kantor;
  const activeConfig = MAP_TARGETS[selectedId];
  const activeLat = activePlace?.location.lat ?? null;
  const activeLng = activePlace?.location.lng ?? null;

  useEffect(() => {
    if (!map || activeLat === null || activeLng === null) return;
    const focusKey = `${selectedId}:${activeLat}:${activeLng}`;
    if (lastFocusedKeyRef.current === focusKey) return;
    lastFocusedKeyRef.current = focusKey;

    if (selectedId === 'wilayah' && activePlace?.viewport) {
      map.fitBounds(activePlace.viewport, { top: 44, right: 24, bottom: 28, left: 24 });
    } else {
      map.panTo({ lat: activeLat, lng: activeLng });
      map.setZoom(MAP_TARGETS[selectedId].defaultZoom);
    }
  }, [map, selectedId, activeLat, activeLng, activePlace?.viewport]);

  const handleRetry = useCallback(() => {
    hasAttemptedFetch = false;
    inFlightPlacesPromise = null;
    setFetchError(null);
    setRetryNonce((n) => n + 1);
  }, []);

  if (loadingStatus === APILoadingStatus.FAILED || loadingStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="h-[400px] sm:h-[460px] w-full bg-[#F2F1EA] flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-8 h-8 text-[#234B38] mb-3" aria-hidden="true" />
        <p className="text-sm font-semibold text-[#234B38]">
          Peta Google Maps Kalurahan Monggol
        </p>
        <p className="text-xs text-[#777D78] mt-1 max-w-md">
          Buka langsung lokasi Wilayah Kalurahan Monggol maupun Balai Kalurahan Monggol di Google Maps melalui tautan di bawah.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <a
            href={MAP_TARGETS.wilayah.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1A73E8] hover:bg-[#1558B0] text-white text-xs font-semibold transition-colors"
          >
            <span>Buka Wilayah di Maps</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <a
            href={MAP_TARGETS.kantor.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#234B38] text-[#234B38] hover:bg-[#234B38] hover:text-white text-xs font-semibold transition-colors"
          >
            <span>Buka Balai Kalurahan</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    );
  }

  if (!hasAnyResolved) {
    return (
      <div className="h-[400px] sm:h-[460px] w-full bg-[#F2F1EA] flex flex-col items-center justify-center p-6 text-center">
        {isFetchingPlaces || loadingStatus === APILoadingStatus.LOADING || !placesReady ? (
          <>
            <Loader2 className="w-7 h-7 text-[#234B38] animate-spin mb-3" aria-hidden="true" />
            <p className="text-sm font-medium text-[#234B38]">
              Memuat peta wilayah Kalurahan Monggol dari Google Maps...
            </p>
          </>
        ) : (
          <>
            <MapPin className="w-8 h-8 text-[#234B38] mb-3" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#234B38]">
              {fetchError ? 'Peta interaktif belum dapat dimuat' : 'Lokasi Google Maps Kalurahan Monggol'}
            </p>
            <p className="text-xs text-[#777D78] mt-1 max-w-md">
              {fetchError || 'Buka lokasi langsung di aplikasi Google Maps atau coba muat ulang peta.'}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#252B28]/20 bg-white hover:bg-[#F7F6F0] text-xs font-semibold text-[#234B38] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Muat Ulang Peta</span>
              </button>
              <a
                href={activeConfig.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1A73E8] hover:bg-[#1558B0] text-white text-xs font-semibold transition-colors"
              >
                <span>Buka di Maps</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </>
        )}
      </div>
    );
  }

  const initialCenter = (resolvedPlaces.wilayah || resolvedPlaces.kantor)!.location;

  return (
    <div className="relative h-[400px] sm:h-[460px] w-full bg-[#F2F1EA]">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={initialCenter}
        defaultZoom={MAP_TARGETS[selectedId].defaultZoom}
        mapTypeId={mapType}
        gestureHandling="cooperative"
        mapTypeControl={false}
        streetViewControl={false}
        fullscreenControl={true}
        zoomControl={true}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        {TARGET_ORDER.map((targetId) => {
          const place = resolvedPlaces[targetId];
          if (!place) return null;
          return (
            <TargetMarker
              key={targetId}
              config={MAP_TARGETS[targetId]}
              place={place}
              isSelected={selectedId === targetId}
              onSelect={() => onSelectTarget(targetId)}
            />
          );
        })}
      </GoogleMap>

      {/* Kartu Info Mengambang Gaya Google Maps (Pojok Kiri Atas) */}
      <div className="absolute top-3 left-3 z-10 max-w-[270px] sm:max-w-[300px] bg-white rounded-xl shadow-md border border-black/10 p-3.5 sm:p-4">
        <p className="text-sm sm:text-[15px] font-bold text-[#202124] leading-snug">
          {activePlace?.displayName || activeConfig.label}
        </p>
        <p className="text-xs text-[#5F6368] mt-1 leading-relaxed">
          {activePlace?.formattedAddress || activeConfig.subtitle}
        </p>
        <div className="mt-3 flex items-center gap-2">
          <a
            href={activeConfig.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1A73E8] hover:bg-[#1558B0] text-white text-xs font-semibold transition-colors shadow-xs whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Buka di Maps</span>
          </a>
          <a
            href={activeConfig.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Petunjuk arah ke ${activeConfig.label}`}
            title="Petunjuk Arah (Rute)"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#1A73E8]/30 bg-white hover:bg-[#E8F0FE] text-[#1A73E8] transition-colors shrink-0"
          >
            <CornerUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Tombol Alih Tampilan Satelit / Peta (Pojok Kiri Bawah) */}
      <button
        type="button"
        onClick={onToggleMapType}
        aria-label={mapType === 'roadmap' ? 'Ubah ke tampilan satelit' : 'Ubah ke tampilan peta jalan'}
        className="absolute bottom-6 left-3 z-10 w-12 h-12 rounded-lg border-2 border-white shadow-md overflow-hidden bg-[#1E3B2B] text-white flex flex-col items-center justify-end p-1 cursor-pointer hover:scale-105 transition-transform"
        style={{
          backgroundImage:
            mapType === 'roadmap'
              ? 'radial-gradient(circle at 30% 30%, #4E7A56 0%, #234B38 55%, #162E22 100%)'
              : 'linear-gradient(135deg, #F7F6F0 0%, #DCE3D8 55%, #B8C7B6 100%)',
        }}
      >
        <span
          className={`px-1 py-0.5 rounded text-[9px] font-semibold tracking-tight leading-none ${
            mapType === 'roadmap'
              ? 'bg-black/60 text-white'
              : 'bg-white/90 text-[#234B38]'
          }`}
        >
          {mapType === 'roadmap' ? 'Satelit' : 'Peta'}
        </span>
      </button>
    </div>
  );
};

export const MonggolMapGraphic: React.FC = () => {
  const { apiKey, resolvedPlaces } = useGoogleMapsShell();
  const [selectedId, setSelectedId] = useState<MapTargetId>('wilayah');
  const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('roadmap');

  const activeConfig = MAP_TARGETS[selectedId];
  const activePlace = resolvedPlaces[selectedId];
  const allAttributions = TARGET_ORDER.flatMap((id) => resolvedPlaces[id]?.attributions || []);

  const handleToggleMapType = useCallback(() => {
    setMapType((prev) => (prev === 'roadmap' ? 'hybrid' : 'roadmap'));
  }, []);

  return (
    <div className="bg-white border border-[#252B28]/10 rounded-xl overflow-hidden shadow-xs">
      {/* Header & Switcher Lokasi */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-[#252B28]/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#234B38]">
          <MapPin className="w-4 h-4 text-[#376B4D] shrink-0" aria-hidden="true" />
          <span>Peta Kalurahan Monggol</span>
        </div>

        <div className="inline-flex rounded-lg bg-[#F7F6F0] p-1 border border-[#252B28]/10">
          {TARGET_ORDER.map((id) => {
            const cfg = MAP_TARGETS[id];
            const active = selectedId === id;
            const Icon = id === 'kantor' ? Building2 : MapIcon;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedId(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#234B38] text-white shadow-xs'
                    : 'text-[#252B28]/80 hover:text-[#234B38] hover:bg-white/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{cfg.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Google Map Canvas */}
      {apiKey ? (
        <APIProvider apiKey={apiKey} language="id" region="ID">
          <MonggolMapInner
            selectedId={selectedId}
            onSelectTarget={setSelectedId}
            mapType={mapType}
            onToggleMapType={handleToggleMapType}
          />
        </APIProvider>
      ) : (
        <div className="relative h-[400px] sm:h-[460px] w-full bg-[#ECEBE4] overflow-hidden">
          {/* Latar Peta Topografi Minimalis */}
          <svg
            viewBox="0 0 800 460"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-80"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <rect width="800" height="460" fill="#EAEFE8" />
            <path d="M0 160 Q220 120 420 175 T800 140" stroke="#C8DBC5" strokeWidth="10" />
            <path d="M90 380 Q300 320 510 365 T800 340" stroke="#CFE0EC" strokeWidth="7" />
            <path d="M180 0 Q260 220 230 460" stroke="#FFFFFF" strokeWidth="7" />
            <path d="M510 0 Q470 210 540 460" stroke="#FFFFFF" strokeWidth="6" />
            <path d="M0 310 Q340 270 800 325" stroke="#FFFFFF" strokeWidth="7" />
            <path
              d="M350 135 L465 125 L525 190 L500 295 L415 335 L325 275 L315 185 Z"
              fill="#D93025"
              fillOpacity="0.06"
              stroke="#D93025"
              strokeWidth="2.5"
              strokeDasharray="4 4"
            />
          </svg>

          {/* Kartu Info Mengambang Gaya Google Maps (Pojok Kiri Atas) */}
          <div className="absolute top-3 left-3 z-10 max-w-[270px] sm:max-w-[300px] bg-white rounded-xl shadow-md border border-black/10 p-3.5 sm:p-4">
            <div className="flex items-start gap-2">
              <Layers className="w-4 h-4 text-[#1A73E8] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm sm:text-[15px] font-bold text-[#202124] leading-snug">
                  {activeConfig.label}
                </p>
                <p className="text-xs text-[#5F6368] mt-1 leading-relaxed">
                  {activeConfig.subtitle}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <a
                href={activeConfig.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1A73E8] hover:bg-[#1558B0] text-white text-xs font-semibold transition-colors shadow-xs whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Buka di Maps</span>
              </a>
              <a
                href={activeConfig.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Petunjuk arah ke ${activeConfig.label}`}
                title="Petunjuk Arah (Rute)"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#1A73E8]/30 bg-white hover:bg-[#E8F0FE] text-[#1A73E8] transition-colors shrink-0"
              >
                <CornerUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Tautan Cepat Tampilan Google Maps (Pojok Kiri Bawah) */}
          <a
            href={activeConfig.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-4 left-3 z-10 w-12 h-12 rounded-lg border-2 border-white shadow-md overflow-hidden bg-[#1E3B2B] text-white flex flex-col items-center justify-end p-1 hover:scale-105 transition-transform"
            style={{
              backgroundImage: 'radial-gradient(circle at 30% 30%, #4E7A56 0%, #234B38 55%, #162E22 100%)',
            }}
            aria-label={`Buka ${activeConfig.label} di Google Maps`}
          >
            <span className="px-1 py-0.5 rounded bg-black/60 text-white text-[9px] font-semibold tracking-tight leading-none">
              Maps
            </span>
          </a>
        </div>
      )}

      {/* Keterangan Titik Terpilih & Tautan Langsung Google Maps */}
      <div className="p-4 sm:p-5 bg-white border-t border-[#252B28]/10 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-[#376B4D] shrink-0 mt-1" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#234B38]">
                {activePlace?.displayName || activeConfig.label}
              </p>
              <p className="text-xs sm:text-sm text-[#777D78] mt-0.5 leading-relaxed">
                {activePlace?.formattedAddress || activeConfig.subtitle}
              </p>
              {activePlace?.plusCode && (
                <p className="text-xs font-mono text-[#777D78] mt-1">
                  Plus Code: {activePlace.plusCode}
                </p>
              )}
            </div>
          </div>

          <a
            href={activeConfig.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#234B38] hover:bg-[#376B4D] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <span>Buka di Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="pt-2.5 border-t border-[#252B28]/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#777D78]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href={MAP_TARGETS.wilayah.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#234B38] underline underline-offset-2"
            >
              <span>Maps Wilayah Monggol</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <a
              href={MAP_TARGETS.kantor.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#234B38] underline underline-offset-2"
            >
              <span>Maps Balai Kalurahan</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>

          {allAttributions.length > 0 && (
            <div className="text-[11px] text-[#777D78]">
              Sumber data:{' '}
              {allAttributions.map((attr, idx) => (
                <React.Fragment key={`${attr.provider}-${idx}`}>
                  {idx > 0 && ', '}
                  {attr.providerURI ? (
                    <a
                      href={attr.providerURI}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      {attr.provider}
                    </a>
                  ) : (
                    attr.provider
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
