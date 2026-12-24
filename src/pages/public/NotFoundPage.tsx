import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { SEOHead } from '../../components/common/SEOHead';

export const NotFoundPage: React.FC = () => {
  const { lang } = useApp();
  const { t } = useTranslation();

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-28 text-center">
      <SEOHead title={t('notFound.title')} noIndex />
      <p className="font-tech text-5xl font-bold text-[#064E3B]">404</p>
      <h1 className="mt-4 text-2xl sm:text-3xl font-bold text-[#0F172A]">
        {t('notFound.title')}
      </h1>
      <p className="mt-3 text-sm text-slate-600">{t('notFound.subtitle')}</p>
      <Link
        to={`/${lang}`}
        className="mt-8 rounded-lg bg-[#064E3B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#053E2F] transition-colors"
      >
        {t('notFound.backHome')}
      </Link>
    </div>
  );
};
