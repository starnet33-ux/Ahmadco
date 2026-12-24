import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Search, ShieldCheck, Database } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { fetchFirestoreAuditLogs } from '../../data/rbacService';
import type { FirestoreAuditLog } from '../../types/rbac';

export const AdminAuditLogsPage: React.FC = () => {
  const { db, lang } = useApp();
  const { isSuperAdmin } = useAuth();
  const { t } = useTranslation();

  const [tab, setTab] = useState<'cloud' | 'local'>('cloud');
  const [cloudLogs, setCloudLogs] = useState<FirestoreAuditLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('all');

  const loadCloudLogs = useCallback(async () => {
    if (!isSuperAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchFirestoreAuditLogs();
      setCloudLogs(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    loadCloudLogs();
  }, [loadCloudLogs]);

  const availableActions = useMemo(() => {
    const set = new Set<string>();
    cloudLogs.forEach((l) => {
      if (l.action) set.add(l.action);
    });
    return Array.from(set).sort();
  }, [cloudLogs]);

  const filteredCloudLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cloudLogs.filter((log) => {
      if (actionFilter !== 'all' && log.action !== actionFilter) return false;
      if (!q) return true;
      return (
        log.userName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.resource.toLowerCase().includes(q) ||
        log.description.toLowerCase().includes(q)
      );
    });
  }, [cloudLogs, searchQuery, actionFilter]);

  const filteredLocalLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return db.auditLogs.filter((log) => {
      if (!q) return true;
      return (
        log.action.toLowerCase().includes(q) ||
        log.summaryAr.toLowerCase().includes(q) ||
        log.summaryEn.toLowerCase().includes(q) ||
        log.actorEmail.toLowerCase().includes(q)
      );
    });
  }, [db.auditLogs, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0F172A]">{t('admin.auditLogs')}</h2>
          <p className="mt-1 text-xs text-slate-500">
            {lang === 'ar'
              ? 'سجل غير قابل للتعديل للعمليات الإدارية والمصادقة وإدارة الصلاحيات.'
              : 'Append-only audit trail for authentication, RBAC changes, and administrative actions.'}
          </p>
        </div>

        <button
          type="button"
          onClick={loadCloudLogs}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#064E3B] disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{lang === 'ar' ? 'تحديث' : 'Refresh'}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setTab('cloud')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            tab === 'cloud'
              ? 'bg-[#064E3B] text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:border-[#064E3B]'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>
            {lang === 'ar'
              ? `سجل الأمان والصلاحيات (${cloudLogs.length})`
              : `Security & RBAC Logs (${cloudLogs.length})`}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTab('local')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            tab === 'local'
              ? 'bg-[#064E3B] text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:border-[#064E3B]'
          }`}
        >
          <Database className="h-3.5 w-3.5" />
          <span>
            {lang === 'ar'
              ? `سجل الكتالوج المحلي (${db.auditLogs.length})`
              : `Local Catalog Logs (${db.auditLogs.length})`}
          </span>
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              lang === 'ar'
                ? 'بحث بالمستخدم أو العملية أو الوصف...'
                : 'Search by user, action, or description...'
            }
            className="w-full rounded-lg border border-slate-300 bg-white py-2 ps-9 pe-3 text-sm focus:border-[#064E3B] focus:outline-none"
          />
        </div>
        {tab === 'cloud' && availableActions.length > 0 && (
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#064E3B] focus:outline-none"
          >
            <option value="all">
              {lang === 'ar' ? 'جميع العمليات' : 'All Actions'}
            </option>
            {availableActions.map((act) => (
              <option key={act} value={act}>
                {act}
              </option>
            ))}
          </select>
        )}
      </div>

      {error && tab === 'cloud' && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          {tab === 'cloud' ? (
            <table className="w-full text-sm">
              <thead className="bg-[#F3F4F6]/70 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="py-3 px-4 text-start font-semibold">
                    {lang === 'ar' ? 'العملية' : 'Action'}
                  </th>
                  <th className="py-3 px-4 text-start font-semibold">
                    {lang === 'ar' ? 'المورد' : 'Resource'}
                  </th>
                  <th className="py-3 px-4 text-start font-semibold">
                    {lang === 'ar' ? 'الوصف' : 'Description'}
                  </th>
                  <th className="py-3 px-4 text-start font-semibold">
                    {lang === 'ar' ? 'المنفّذ' : 'Actor'}
                  </th>
                  <th className="py-3 px-4 text-end font-semibold">{t('common.date')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && cloudLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                      <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#064E3B] border-t-transparent" />
                    </td>
                  </tr>
                ) : filteredCloudLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                      {t('common.emptySection')}
                    </td>
                  </tr>
                ) : (
                  filteredCloudLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-tech text-xs font-semibold text-[#064E3B] uppercase whitespace-nowrap">
                        {log.action}
                      </td>
                      <td className="py-3 px-4 font-tech text-xs text-slate-600 whitespace-nowrap">
                        {log.resource}
                      </td>
                      <td className="py-3 px-4 text-slate-700">{log.description}</td>
                      <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {log.userName}
                      </td>
                      <td className="py-3 px-4 text-end font-tech text-xs text-slate-500 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-[#F3F4F6]/70 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="py-3 px-4 text-start font-semibold">
                    {lang === 'ar' ? 'العملية' : 'Action'}
                  </th>
                  <th className="py-3 px-4 text-start font-semibold">
                    {lang === 'ar' ? 'الوصف' : 'Summary'}
                  </th>
                  <th className="py-3 px-4 text-start font-semibold">
                    {lang === 'ar' ? 'المنفّذ' : 'Actor'}
                  </th>
                  <th className="py-3 px-4 text-end font-semibold">{t('common.date')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLocalLogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-sm text-slate-500">
                      {t('common.emptySection')}
                    </td>
                  </tr>
                ) : (
                  filteredLocalLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-tech text-xs font-semibold text-[#064E3B] uppercase">
                        {log.action}
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {lang === 'ar' ? log.summaryAr : log.summaryEn}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500" dir="ltr">
                        {log.actorEmail}
                      </td>
                      <td className="py-3 px-4 text-end font-tech text-xs text-slate-500 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
