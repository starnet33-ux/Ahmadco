import React, { useEffect, useState } from 'react';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';

export const FloatingActions: React.FC = () => {
  const { db, lang } = useApp();
  const { t } = useTranslation();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cleanWhatsapp = db.settings.whatsapp.replace(/[^\d]/g, '');

  return (
    <div
      className={`fixed bottom-5 z-40 flex flex-col gap-2.5 ${
        lang === 'ar' ? 'right-5' : 'left-5'
      }`}
    >
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={t('common.backToTop')}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0F172A] shadow-md transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#064E3B] hover:text-[#064E3B]"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
      {cleanWhatsapp && (
        <a
          href={`https://wa.me/${cleanWhatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('common.whatsappInquiry')}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#10B981] text-white shadow-md transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#064E3B]"
        >
          <MessageCircle className="h-5 w-5" />
        </a>
      )}
    </div>
  );
};
