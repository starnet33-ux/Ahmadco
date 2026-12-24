import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface SectionHeaderProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionTo?: string;
  align?: 'start' | 'center';
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  kicker,
  title,
  subtitle,
  actionLabel,
  actionTo,
  align = 'start',
}) => {
  const { lang } = useApp();
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div
      className={`flex flex-col gap-4 mb-10 ${
        align === 'center'
          ? 'items-center text-center max-w-2xl mx-auto'
          : 'md:flex-row md:items-end md:justify-between'
      }`}
    >
      <div className={align === 'center' ? 'text-center' : 'max-w-2xl'}>
        {kicker && (
          <p className="text-sm font-semibold text-[#064E3B] mb-2">{kicker}</p>
        )}
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] text-balance">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600">{subtitle}</p>
        )}
      </div>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#064E3B] hover:text-[#10B981] transition-colors whitespace-nowrap shrink-0"
        >
          <span>{actionLabel}</span>
          <ArrowIcon className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
};
