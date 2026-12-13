'use client';

import React, { useState } from 'react';
import { Building2, ExternalLink, Map as MapIcon, MapPin } from 'lucide-react';

export type MapTargetId = 'wilayah' | 'kantor';

interface MapTargetConfig {
  id: MapTargetId;
  shortLabel: string;
  label: string;
  subtitle: string;
  embedUrl: string;
  mapsUrl: string;
  directionsUrl: string;
}

export const BALAI_KALURAHAN_MAPS_URL = 'https://maps.app.goo.gl/snPB4KYcSjDpLDZq7?g_st=aw';
export const WILAYAH_MONGGOL_MAPS_URL = 'https://maps.app.goo.gl/EDWWFvb8j7kE52Me6';

const MAP_TARGETS: Record<MapTargetId, MapTargetConfig> = {
  wilayah: {
    id: 'wilayah',
    shortLabel: 'Wilayah Kalurahan',
    label: 'Kalurahan Monggol',
    subtitle: 'Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul, Daerah Istimewa Yogyakarta',
    embedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31600.0!2d110.5170568!3d-8.0466854!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e7bb1ee430b289d%3A0xcc73c2859cc8291a!2sMonggol%2C%20Kec.%20Saptosari%2C%20Kabupaten%20Gunungkidul%2C%20Daerah%20Istimewa%20Yogyakarta!5e0!3m2!1sid!2sid!4v1751653587625!5m2!1sid!2sid',
    mapsUrl: WILAYAH_MONGGOL_MAPS_URL,
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=Monggol%2C+Saptosari%2C+Gunungkidul',
  },
  kantor: {
    id: 'kantor',
    shortLabel: 'Balai Kalurahan',
    label: 'Balai Kalurahan Monggol',
    subtitle:
      'Kantor Desa Monggol, Jl. Pantai Sel. Jawa KM 14, Baros Lor, Monggol, Saptosari, Gunungkidul 55871',
    embedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3950.0!2d110.5346367!3d-8.0520112!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e7bb143e8c5a40d%3A0xf811406d83a30e37!2sKantor%20Desa%20Monggol!5e0!3m2!1sid!2sid!4v1751653587625!5m2!1sid!2sid',
    mapsUrl: BALAI_KALURAHAN_MAPS_URL,
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=Kantor+Desa+Monggol%2C+Saptosari%2C+Gunungkidul',
  },
};

const TARGET_ORDER: MapTargetId[] = ['wilayah', 'kantor'];

export const MonggolMapGraphic: React.FC = () => {
  const [selectedId, setSelectedId] = useState<MapTargetId>('wilayah');
  const activeConfig = MAP_TARGETS[selectedId];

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

      {/* Google Maps Embed Iframe (tanpa API key, langsung tampil di lokal & hosting) */}
      <div className="relative h-[400px] sm:h-[460px] w-full bg-[#ECEBE4]">
        <iframe
          key={activeConfig.id}
          title={`Peta Google Maps - ${activeConfig.label}`}
          src={activeConfig.embedUrl}
          className="w-full h-full border-0 block"
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      {/* Keterangan Titik Terpilih & Tautan Langsung Google Maps */}
      <div className="p-4 sm:p-5 bg-white border-t border-[#252B28]/10 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-[#376B4D] shrink-0 mt-1" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#234B38]">{activeConfig.label}</p>
              <p className="text-xs sm:text-sm text-[#777D78] mt-0.5 leading-relaxed">
                {activeConfig.subtitle}
              </p>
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

          <a
            href={activeConfig.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-[#234B38] underline underline-offset-2"
          >
            <span>Petunjuk Arah (Rute)</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
};
