import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Mail, Phone, MapPin, Clock, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../common/BrandLogo';
import { FloatingActions } from '../common/FloatingActions';
import { ToastContainer } from '../common/ToastContainer';

export const PublicLayout: React.FC = () => {
  const { lang, setLanguage, db } = useApp();
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleLanguage = () => {
    const nextLang = lang === 'ar' ? 'en' : 'ar';
    setLanguage(nextLang);
    const stripped = location.pathname.replace(/^\/(ar|en)/, '') || '';
    navigate(`/${nextLang}${stripped}${location.search}`, { replace: true });
    setMobileOpen(false);
  };

  const navItems = [
    { to: `/${lang}`, label: t('nav.home'), end: true },
    { to: `/${lang}/about`, label: t('nav.about') },
    { to: `/${lang}/products`, label: t('nav.products') },
    { to: `/${lang}/services`, label: t('nav.services') },
    { to: `/${lang}/projects`, label: t('nav.projects') },
    { to: `/${lang}/blog`, label: t('nav.blog') },
    { to: `/${lang}/contact`, label: t('nav.contact') },
  ];

  const companyName = lang === 'ar' ? db.settings.companyNameAr : db.settings.companyNameEn;
  const tagline = lang === 'ar' ? db.settings.taglineAr : db.settings.taglineEn;
  const address = lang === 'ar' ? db.settings.addressAr : db.settings.addressEn;
  const hours = lang === 'ar' ? db.settings.workingHoursAr : db.settings.workingHoursEn;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F172A]">
      {/* Header */}
      <header className="sticky top-0 z-40 h-[68px] border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <Link to={`/${lang}`} className="shrink-0" onClick={() => setMobileOpen(false)}>
            <BrandLogo />
          </Link>

          {/* Zone 2: Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-6" aria-label="Main navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#064E3B] underline decoration-[#10B981] decoration-2 underline-offset-8'
                      : 'text-slate-600 hover:text-[#064E3B]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Language Switch & Primary CTA */}
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#064E3B] hover:text-[#064E3B] transition-colors whitespace-nowrap shrink-0"
              aria-label="Switch Language"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{t('nav.switchLang')}</span>
            </button>
            <Link
              to={`/${lang}/contact?tab=quote`}
              className="rounded-lg bg-[#064E3B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#053E2F] transition-colors whitespace-nowrap shrink-0"
            >
              {t('nav.quote')}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="xl:hidden rounded-lg border border-slate-200 p-2 text-[#0F172A] hover:bg-slate-50"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex sm:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-[#0F172A]"
            >
              {t('nav.switchLang')}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="rounded-lg border border-slate-200 p-2 text-[#0F172A]"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileOpen && (
          <div className="xl:hidden border-b border-slate-200 bg-white shadow-lg">
            <nav className="mx-auto max-w-7xl px-4 py-4 space-y-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-lg px-3.5 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-[#064E3B]/8 text-[#064E3B]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to={`/${lang}/calculator`}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {t('nav.calculator')}
              </Link>
              <div className="pt-3 flex gap-2">
                <Link
                  to={`/${lang}/contact?tab=quote`}
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg bg-[#064E3B] px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  {t('nav.quote')}
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[#0F172A] text-slate-300 border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-4">
              <BrandLogo inverted />
              <p className="text-sm leading-relaxed text-slate-400">{tagline}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-4">{t('footer.linksTitle')}</h3>
              <ul className="space-y-2.5 text-sm">
                <li><Link to={`/${lang}`} className="hover:text-[#10B981] transition-colors">{t('nav.home')}</Link></li>
                <li><Link to={`/${lang}/about`} className="hover:text-[#10B981] transition-colors">{t('nav.about')}</Link></li>
                <li><Link to={`/${lang}/products`} className="hover:text-[#10B981] transition-colors">{t('nav.products')}</Link></li>
                <li><Link to={`/${lang}/calculator`} className="hover:text-[#10B981] transition-colors">{t('nav.calculator')}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-4">{t('footer.solutionsTitle')}</h3>
              <ul className="space-y-2.5 text-sm">
                <li><Link to={`/${lang}/services`} className="hover:text-[#10B981] transition-colors">{t('nav.services')}</Link></li>
                <li><Link to={`/${lang}/projects`} className="hover:text-[#10B981] transition-colors">{t('nav.projects')}</Link></li>
                <li><Link to={`/${lang}/blog`} className="hover:text-[#10B981] transition-colors">{t('nav.blog')}</Link></li>
                <li><Link to={`/${lang}/contact`} className="hover:text-[#10B981] transition-colors">{t('nav.contact')}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-4">{t('footer.contactTitle')}</h3>
              <div className="space-y-3 text-sm text-slate-400">
                {db.settings.phone && (
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-[#10B981] shrink-0" />
                    <span dir="ltr" className="font-tech">{db.settings.phone}</span>
                  </p>
                )}
                {db.settings.email && (
                  <p className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 text-[#10B981] shrink-0" />
                    <span dir="ltr">{db.settings.email}</span>
                  </p>
                )}
                {address && (
                  <p className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 text-[#10B981] shrink-0 mt-0.5" />
                    <span>{address}</span>
                  </p>
                )}
                {hours && (
                  <p className="flex items-start gap-2.5">
                    <Clock className="h-4 w-4 text-[#10B981] shrink-0 mt-0.5" />
                    <span>{hours}</span>
                  </p>
                )}
                {!db.settings.phone && !db.settings.email && !address && (
                  <p className="text-xs leading-relaxed text-slate-400">
                    {t('home.contactPending')}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>
              © {new Date().getFullYear()} {companyName}. {t('footer.rights')}.
            </p>
            <Link to="/admin/login" className="hover:text-white transition-colors">
              {t('footer.adminLink')}
            </Link>
          </div>
        </div>
      </footer>

      <FloatingActions />
      <ToastContainer />
    </div>
  );
};
