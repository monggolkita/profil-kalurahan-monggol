import React from 'react';

interface VillageEmblemProps {
  className?: string;
  inverted?: boolean;
}

export const VillageEmblem: React.FC<VillageEmblemProps> = ({
  className = 'w-8 h-8',
  inverted = false,
}) => {
  const strokeColor = inverted ? '#F7F6F0' : '#234B38';
  const accentColor = inverted ? '#A8BEA5' : '#376B4D';

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="8"
        stroke={strokeColor}
        strokeWidth="1.5"
      />
      {/* Atap Pendopo */}
      <path
        d="M9 21L20 11.5L31 21"
        stroke={strokeColor}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bukit Karst */}
      <path
        d="M8 28.5C11.5 24.5 15 24.5 18.5 28.5C21.5 25 25.5 23.5 32 28.5"
        stroke={accentColor}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Tunas / Kehidupan */}
      <path
        d="M20 24.5V16.5M20 19.5C20 17.5 22 16.5 23.5 16.5C23.5 18.5 22 19.5 20 19.5Z"
        stroke={accentColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
