import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Database, Trash2, Plus, ArrowLeft, ArrowRight, Users, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export const AdminDashboardPage: React.FC = () => {
  const { db, lang, hasDemoData, importDemoData, removeDemoData, showToast } = useApp();
  const { isSuperAdmin, canView } = useAuth();
  const { t } = useTranslation();
  const [confirmClearDemo, setConfirmClearDemo] = useState(false);

  const inStockCount = db.products.filter((p) => p.availability === 'in_stock').length;
  const outOfStockCount = db.products.filter((p) => p.availability === 'out_of_stock').length;
  const onOrderCount = db.products.filter((p) => p.availability === 'on_order').length;

  const stats = [
    { label: t('admin.stats.products'), value: db.products.length },
    { label: t('admin.stats.categories'), value: db.categories.length },
    { label: t('admin.stats.projects'), value: db.projects.length },
    { label: t('admin.stats.posts'), value: db.posts.length },
    { label: t('admin.stats.messages'), value: db.messages.length },
    { label: t('admin.stats.quotations'), value: db.quotations.length },
    { label: t('admin.stats.inStock'), value: inStockCount },
    { label: t('admin.stats.outOfStock'), value: outOfStockCount },
  ];

  const chartData = [
    { name: lang === 'ar' ? 'متوفر' : 'In Stock', count: inStockCount },
    { name: lang === 'ar' ? 'بالطلب' : 'On Order', count: onOrderCount },
    { name: lang === 'ar' ? 'نفد' : 'Out', count: outOfStockCount },
    { name: lang === 'ar' ? 'الرسائل' : 'Messages', count: db.messages.length },
    { name: lang === 'ar' ? 'عروض الأسعار' : 'Quotes', count: db.quotations.length },
  ];

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0F172A]">{t('admin.overview')}</h2>
          <p className="mt-1 text-xs text-slate-500">
            {lang === 'ar'
              ? 'إدارة المستخدمين والأدوار والدعوات وسجل الأمان مرتبطة بـ Firebase Auth و Cloud Firestore، بينما تبقى بيانات الكتالوج التجريبي محفوظة محلياً.'
              : 'Users, roles, invitations, and security audit logs run on Firebase Auth & Cloud Firestore; catalog data remains stored locally.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {isSuperAdmin && (
            <>
              <Link
                to="/admin/users"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#064E3B]"
              >
                <Users className="h-3.5 w-3.5 text-[#064E3B]" />
                <span>{lang === 'ar' ? 'إدارة المستخدمين' : 'Users'}</span>
              </Link>
              <Link
                to="/admin/roles"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#064E3B]"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#064E3B]" />
                <span>{lang === 'ar' ? 'الأدوار والصلاحيات' : 'Roles'}</span>
              </Link>
            </>
          )}
          {canView('products') && (
            <Link
              to="/admin/products"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#064E3B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#053E2F]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'إدارة المنتجات' : 'Manage Products'}</span>
            </Link>
          )}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="text-xs font-medium text-slate-500">{s.label}</div>
            <div className="mt-2 text-2xl font-bold text-[#0F172A] font-tech">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Inventory & Inquiries Chart */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-sm font-bold text-[#0F172A] mb-5">
            {lang === 'ar' ? 'ملخص المخزون والاستفسارات' : 'Inventory & Inquiries Overview'}
          </h3>
          <div className="h-[260px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#064E3B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Demo Data Control Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Database className="h-5 w-5 text-[#064E3B]" />
              <h3 className="text-sm font-bold text-[#0F172A]">
                {lang === 'ar' ? 'إدارة البيانات التجريبية' : 'Demo Sample Data'}
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              {hasDemoData ? t('admin.demoActive') : t('admin.demoInactive')}
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  importDemoData();
                  showToast(
                    lang === 'ar' ? 'تم استيراد البيانات التجريبية.' : 'Demo data imported.'
                  );
                }}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#064E3B]"
              >
                {t('admin.seedDemo')}
              </button>
              {hasDemoData && (
                <button
                  type="button"
                  onClick={() => setConfirmClearDemo(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t('admin.clearDemo')}</span>
                </button>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A]">{t('admin.auditLogs')}</h3>
              <Link
                to="/admin/logs"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#064E3B] hover:underline"
              >
                <span>{t('common.all')}</span>
                <ArrowIcon className="h-3 w-3" />
              </Link>
            </div>
            {db.auditLogs.length === 0 ? (
              <p className="text-xs text-slate-500">{t('common.emptySection')}</p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {db.auditLogs.slice(0, 4).map((log) => (
                  <li key={log.id} className="py-2.5 flex items-center justify-between gap-2">
                    <span className="text-slate-700 truncate">
                      {lang === 'ar' ? log.summaryAr : log.summaryEn}
                    </span>
                    <span className="font-tech text-slate-400 shrink-0">
                      {new Date(log.timestamp).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClearDemo}
        title={t('admin.clearDemo')}
        description={
          lang === 'ar'
            ? 'سيتم حذف جميع المنتجات والتصنيفات والمشاريع والمقالات الموسومة كبيانات تجريبية فقط، ولن تُحذف بياناتك الخاصة.'
            : 'This removes only records marked as Demo Sample data. Your custom records remain untouched.'
        }
        onCancel={() => setConfirmClearDemo(false)}
        onConfirm={() => {
          removeDemoData();
          setConfirmClearDemo(false);
          showToast(lang === 'ar' ? 'تم حذف البيانات التجريبية.' : 'Demo data cleared.');
        }}
      />
    </div>
  );
};
