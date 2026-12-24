import React, { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  FileText,
  Inbox,
  Settings,
  History,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Globe,
  Users,
  ShieldCheck,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../common/BrandLogo';
import { SEOHead } from '../common/SEOHead';
import { ToastContainer } from '../common/ToastContainer';

export const AdminLayout: React.FC = () => {
  const { lang, setLanguage, db } = useApp();
  const { authReady, isActiveUser, isSuperAdmin, profile, role, logout, canView } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F3F4F6]">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#064E3B] border-t-transparent" />
      </div>
    );
  }

  if (!isActiveUser) {
    return <Navigate to="/admin/login" replace />;
  }

  const newInquiriesCount =
    db.messages.filter((m) => m.status === 'new').length +
    db.quotations.filter((q) => q.status === 'new').length;

  const canViewContent =
    canView('services') ||
    canView('projects') ||
    canView('posts') ||
    canView('banners') ||
    canView('pages') ||
    canView('testimonials');

  const canViewTaxonomy = canView('categories') || canView('brands');
  const canViewInquiries = canView('quotations') || canView('messages');

  const navLinks = [
    {
      to: '/admin',
      label: t('admin.overview'),
      icon: LayoutDashboard,
      end: true,
      visible: true,
    },
    {
      to: '/admin/products',
      label: t('admin.products'),
      icon: Package,
      visible: canView('products'),
    },
    {
      to: '/admin/taxonomy',
      label: t('admin.taxonomy'),
      icon: FolderTree,
      visible: canViewTaxonomy,
    },
    {
      to: '/admin/content',
      label: t('admin.content'),
      icon: FileText,
      visible: canViewContent,
    },
    {
      to: '/admin/inquiries',
      label: t('admin.inquiries'),
      icon: Inbox,
      count: newInquiriesCount,
      visible: canViewInquiries,
    },
    {
      to: '/admin/settings',
      label: t('admin.settings'),
      icon: Settings,
      visible: canView('settings'),
    },
    {
      to: '/admin/users',
      label: lang === 'ar' ? 'المستخدمون' : 'Users',
      icon: Users,
      visible: isSuperAdmin,
    },
    {
      to: '/admin/roles',
      label: lang === 'ar' ? 'الأدوار والصلاحيات' : 'Roles & Permissions',
      icon: ShieldCheck,
      visible: isSuperAdmin,
    },
    {
      to: '/admin/logs',
      label: t('admin.auditLogs'),
      icon: History,
      visible: isSuperAdmin,
    },
  ].filter((item) => item.visible);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const displayName =
    lang === 'ar'
      ? profile?.fullNameAr || profile?.fullNameEn || profile?.email || ''
      : profile?.fullNameEn || profile?.fullNameAr || profile?.email || '';

  const roleLabel =
    lang === 'ar'
      ? role?.nameAr || (isSuperAdmin ? 'المدير الرئيسي' : '')
      : role?.nameEn || (isSuperAdmin ? 'Super Admin' : '');

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#0F172A] text-slate-200">
      <div className="flex h-[68px] items-center justify-between px-5 border-b border-slate-800">
        <Link to="/admin" onClick={() => setSidebarOpen(false)}>
          <BrandLogo inverted compact />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navLinks.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#064E3B] text-white'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.count ? (
                <span className="font-tech text-xs font-semibold text-[#F59E0B]">{item.count}</span>
              ) : null}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-4 space-y-2">
        <div className="flex items-center gap-2.5 px-2 pb-2">
          {profile?.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={displayName}
              className="h-8 w-8 rounded-full object-cover border border-slate-700 shrink-0"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#064E3B] text-xs font-bold text-white">
              {(displayName || 'A').charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 text-xs text-slate-400">
            <div className="font-semibold text-white truncate">{displayName}</div>
            {roleLabel && (
              <div className="text-[11px] text-[#10B981] font-medium truncate">{roleLabel}</div>
            )}
            <div className="truncate text-[11px]" dir="ltr">
              {profile?.email}
            </div>
          </div>
        </div>
        <Link
          to={`/${lang}`}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <ExternalLink className="h-4 w-4" />
          <span>{t('admin.viewSite')}</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-950/50 hover:text-red-200 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>{t('admin.logout')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F3F4F6] text-[#0F172A]">
      <SEOHead title={t('admin.panelTitle')} noIndex />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#0F172A]/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-64 max-w-[82vw] h-full">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-[#0F172A]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base font-bold text-[#0F172A] truncate">
              {t('admin.panelTitle')}
            </h1>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setLanguage(lang === 'ar' ? 'en' : 'ar')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#064E3B] transition-colors"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{t('nav.switchLang')}</span>
            </button>
            <Link
              to={`/${lang}`}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{t('admin.viewSite')}</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <ToastContainer />
    </div>
  );
};
