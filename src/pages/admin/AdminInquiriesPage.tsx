import React, { useMemo, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { exportToCsv } from '../../data/repository';
import type { InquiryStatus } from '../../types';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export const AdminInquiriesPage: React.FC = () => {
  const {
    db,
    lang,
    updateMessageStatus,
    deleteMessage,
    updateQuotationStatus,
    deleteQuotation,
    showToast,
  } = useApp();
  const { t } = useTranslation();

  const [tab, setTab] = useState<'quotations' | 'messages'>('quotations');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [delTarget, setDelTarget] = useState<{ kind: 'msg' | 'qt'; id: string } | null>(null);

  const filteredQuotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.quotations.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return [item.name, item.email, item.phone, item.company, item.details]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [db.quotations, query, statusFilter]);

  const filteredMessages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.messages.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return [item.name, item.email, item.phone, item.subject, item.message]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [db.messages, query, statusFilter]);

  const handleExport = () => {
    if (tab === 'quotations') {
      exportToCsv(
        'ahmedou-quotations.csv',
        ['Name', 'Email', 'Phone', 'Company', 'City', 'Type', 'Load kW', 'Product', 'Details', 'Status', 'Date'],
        filteredQuotes.map((q) => [
          q.name,
          q.email,
          q.phone,
          q.company,
          q.city,
          q.projectType,
          q.estimatedLoadKw,
          q.productName,
          q.details,
          q.status,
          q.createdAt,
        ])
      );
    } else {
      exportToCsv(
        'ahmedou-messages.csv',
        ['Name', 'Email', 'Phone', 'Subject', 'Message', 'Status', 'Date'],
        filteredMessages.map((m) => [m.name, m.email, m.phone, m.subject, m.message, m.status, m.createdAt])
      );
    }
    showToast(lang === 'ar' ? 'تم تصدير ملف CSV.' : 'CSV exported.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-[#0F172A]">{t('admin.inquiries')}</h2>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#064E3B]"
        >
          <Download className="h-4 w-4" />
          <span>{t('common.exportCsv')}</span>
        </button>
      </div>

      {/* Tabs & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex rounded-lg bg-white border border-slate-200 p-1 shrink-0">
          <button
            type="button"
            onClick={() => setTab('quotations')}
            className={`rounded-md px-4 py-1.5 text-xs font-semibold ${
              tab === 'quotations' ? 'bg-[#064E3B] text-white' : 'text-slate-600'
            }`}
          >
            {t('admin.stats.quotations')} ({db.quotations.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('messages')}
            className={`rounded-md px-4 py-1.5 text-xs font-semibold ${
              tab === 'messages' ? 'bg-[#064E3B] text-white' : 'text-slate-600'
            }`}
          >
            {t('admin.stats.messages')} ({db.messages.length})
          </button>
        </div>

        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('common.search')}
            className="w-full rounded-lg border border-slate-300 bg-white py-2 ps-9 pe-3 text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="all">{t('common.all')}</option>
          <option value="new">{t('admin.statusLabels.new')}</option>
          <option value="in_progress">{t('admin.statusLabels.in_progress')}</option>
          <option value="completed">{t('admin.statusLabels.completed')}</option>
        </select>
      </div>

      {/* List */}
      <div className="space-y-3">
        {tab === 'quotations' ? (
          filteredQuotes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              {t('common.noResults')}
            </div>
          ) : (
            filteredQuotes.map((q) => (
              <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-bold text-[#0F172A]">{q.name} {q.company ? `· ${q.company}` : ''}</div>
                    <div className="text-xs text-slate-500 font-tech mt-0.5" dir="ltr">
                      {q.email} · {q.phone} {q.city ? `· ${q.city}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={q.status}
                      onChange={(e) => updateQuotationStatus(q.id, e.target.value as InquiryStatus)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="new">{t('admin.statusLabels.new')}</option>
                      <option value="in_progress">{t('admin.statusLabels.in_progress')}</option>
                      <option value="completed">{t('admin.statusLabels.completed')}</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setDelTarget({ kind: 'qt', id: q.id })}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-700 whitespace-pre-line">{q.details}</p>
                <div className="text-xs text-slate-500 flex flex-wrap gap-3 pt-2 border-t border-slate-100">
                  <span>{t(`contact.types.${q.projectType}`)}</span>
                  {q.estimatedLoadKw ? <span className="font-tech">{q.estimatedLoadKw} kWp</span> : null}
                  {q.productName ? <span>{q.productName}</span> : null}
                  <span className="font-tech ms-auto">{new Date(q.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))
          )
        ) : filteredMessages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            {t('common.noResults')}
          </div>
        ) : (
          filteredMessages.map((m) => (
            <div key={m.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-bold text-[#0F172A]">{m.subject}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {m.name} · <span dir="ltr" className="font-tech">{m.email} · {m.phone}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={m.status}
                    onChange={(e) => updateMessageStatus(m.id, e.target.value as InquiryStatus)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                  >
                    <option value="new">{t('admin.statusLabels.new')}</option>
                    <option value="in_progress">{t('admin.statusLabels.in_progress')}</option>
                    <option value="completed">{t('admin.statusLabels.completed')}</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setDelTarget({ kind: 'msg', id: m.id })}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-slate-700 whitespace-pre-line">{m.message}</p>
              <div className="text-xs text-slate-400 font-tech pt-2 border-t border-slate-100">
                {new Date(m.createdAt).toLocaleString()}
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(delTarget)}
        onCancel={() => setDelTarget(null)}
        onConfirm={() => {
          if (delTarget?.kind === 'qt') deleteQuotation(delTarget.id);
          if (delTarget?.kind === 'msg') deleteMessage(delTarget.id);
          setDelTarget(null);
          showToast(lang === 'ar' ? 'تم الحذف.' : 'Deleted.');
        }}
      />
    </div>
  );
};
