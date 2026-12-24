import React from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Wrench,
  Home,
  Building2,
  Droplets,
  BatteryCharging,
  ShieldCheck,
  LineChart,
  Sun,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { SEOHead } from '../../components/common/SEOHead';
import { SmartImage } from '../../components/common/SmartImage';

const ICONS: Record<string, React.FC<{ className?: string }>> = {
  Compass,
  Wrench,
  Home,
  Building2,
  Droplets,
  BatteryCharging,
  ShieldCheck,
  LineChart,
};

export const ServicesPage: React.FC = () => {
  const { lang, db } = useApp();
  const { t } = useTranslation();

  const services = db.services
    .filter((s) => s.published)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="bg-white py-12 lg:py-16">
      <SEOHead title={t('services.title')} description={t('services.subtitle')} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
            {t('services.title')}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            {t('services.subtitle')}
          </p>
        </div>

        {services.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500">
            {t('common.emptySection')}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {services.map((service, idx) => {
              const Icon = ICONS[service.iconName] || Sun;
              const title = lang === 'ar' ? service.titleAr : service.titleEn;
              const desc = lang === 'ar' ? service.descriptionAr : service.descriptionEn;
              const details = lang === 'ar' ? service.detailsAr : service.detailsEn;

              return (
                <article
                  key={service.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white flex flex-col"
                >
                  {service.image && (
                    <div className="aspect-[16/9] overflow-hidden bg-[#F3F4F6]">
                      <SmartImage src={service.image} alt={title} className="h-full w-full object-cover" />
                    </div>
                  )}
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                      <Icon className="h-5 w-5 text-[#064E3B]" />
                      <span className="font-tech text-xs text-slate-400">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-[#0F172A]">{title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
                    {details && (
                      <p className="mt-3 pt-3 border-t border-slate-100 text-sm text-slate-500">
                        {details}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-16 rounded-2xl bg-[#064E3B] px-6 py-10 sm:px-10 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <h2 className="text-xl sm:text-2xl font-bold">{t('services.ctaTitle')}</h2>
          <Link
            to={`/${lang}/contact?tab=quote`}
            className="rounded-lg bg-[#F59E0B] px-6 py-3 text-sm font-bold text-[#0F172A] hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 text-center"
          >
            {t('services.ctaButton')}
          </Link>
        </div>
      </div>
    </div>
  );
};
