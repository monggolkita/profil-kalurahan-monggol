import React from 'react';

interface VillageEmblemProps {
  className?: string;
  inverted?: boolean;
}

export const VillageEmblem: React.FC<VillageEmblemProps> = ({
  className = 'w-8 h-8',
}) => {
  return (
    <img
      src="/assets/aistudio/logo_GK_2026_warna_db54f461.png"
      alt="Lambang Kabupaten Gunungkidul — Kalurahan Monggol"
      className={`${className} object-contain select-none`}
    />
  );
};
