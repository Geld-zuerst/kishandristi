import React from 'react';

export const BrandLogo: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <rect width="64" height="64" rx="16" fill="#1F5D3A" />
    <path
      d="M15 44c5-14 18-24 34-26-2 15-12 28-28 30-2 0-4-1.5-6-4z"
      fill="#72A85A"
    />
    <path
      d="M18 42c7-8 16-16 27-21"
      stroke="#F7F4E8"
      strokeWidth="2.5"
      strokeLinecap="round"
      fill="none"
    />
    <circle cx="44" cy="21" r="6.5" fill="#E5B94B" />
    <circle cx="44" cy="21" r="2.8" fill="#1F5D3A" />
    <path
      d="M12 51c8-3 18-4 40-1.5"
      stroke="#8B5E3C"
      strokeWidth="3"
      strokeLinecap="round"
      fill="none"
    />
  </svg>
);

export const FieldHeroIllustration: React.FC<{ className?: string }> = ({
  className = 'w-full max-w-xs h-auto',
}) => (
  <svg viewBox="0 0 320 150" className={className} aria-hidden="true">
    {/* Soft sky halo */}
    <circle cx="255" cy="40" r="24" fill="#E5B94B" opacity="0.88" />
    <circle cx="255" cy="40" r="34" fill="#E5B94B" opacity="0.22" />
    {/* Distant crop hills */}
    <path
      d="M0 112 Q80 82 170 105 T320 96 L320 150 L0 150 Z"
      fill="#72A85A"
      opacity="0.25"
    />
    <path
      d="M0 124 Q100 104 200 120 T320 112 L320 150 L0 150 Z"
      fill="#8B5E3C"
      opacity="0.2"
    />
    {/* Central healthy crop plant */}
    <path
      d="M112 126 V64"
      stroke="#1F5D3A"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path
      d="M112 96 C82 90 66 74 62 56 C84 56 102 68 112 88Z"
      fill="#72A85A"
    />
    <path
      d="M112 86 C142 78 158 62 162 44 C140 44 122 58 112 78Z"
      fill="#1F5D3A"
    />
    <path
      d="M112 68 C94 56 88 38 94 24 C110 30 118 46 112 68Z"
      fill="#72A85A"
    />
    {/* Smartphone scan frame motif */}
    <rect
      x="176"
      y="34"
      width="58"
      height="88"
      rx="10"
      fill="#FFFFFF"
      stroke="#1F5D3A"
      strokeWidth="3.5"
    />
    <rect x="184" y="45" width="42" height="54" rx="5" fill="#F7F4E8" />
    <path
      d="M193 84c4-11 12-18 24-20-2 11-9 20-20 22-1.5 0-3-1-4-2z"
      fill="#72A85A"
    />
    <circle cx="205" cy="108" r="3.5" fill="#1F5D3A" />
  </svg>
);
