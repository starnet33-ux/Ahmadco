import React from 'react';
import { useApp } from '../../context/AppContext';
import { SmartImage } from './SmartImage';

interface BrandLogoProps {
  inverted?: boolean;
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ inverted = false, compact = false }) => {
  const { lang, db } = useApp();
  const title = lang === 'ar' ? db.settings.companyNameAr : db.settings.companyNameEn;

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      {db.settings.logoUrl ? (
        <SmartImage
          src={db.settings.logoUrl}
          alt={title}
          className="h-8 w-8 rounded-md object-contain shrink-0"
          fallbackText={title.slice(0, 1)}
        />
      ) : (
        <svg
          width="30"
          height="30"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect
            width="32"
            height="32"
            rx="7"
            fill={inverted ? '#10B981' : '#064E3B'}
          />
          <circle cx="16" cy="11.5" r="4" fill="#F59E0B" />
          <path
            d="M7 22.5L11.5 16.5H20.5L25 22.5H7Z"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M16 16.5V22.5M9.5 19.5H22.5" stroke="#FFFFFF" strokeWidth="1.2" />
        </svg>
      )}
      <span
        className={`font-bold tracking-tight whitespace-nowrap shrink-0 ${
          compact ? 'text-[15px]' : 'text-[16px] lg:text-[17px]'
        } ${inverted ? 'text-white' : 'text-[#0F172A]'}`}
      >
        {title}
      </span>
    </span>
  );
};
