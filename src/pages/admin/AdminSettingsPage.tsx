import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { ImageUploader } from '../../components/common/MediaUploader';

export const AdminSettingsPage: React.FC = () => {
  const { db, lang, updateSettings, showToast } = useApp();
  const { t } = useTranslation();
  const [form, setForm] = useState(db.settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    showToast(lang === 'ar' ? 'تم حفظ إعدادات الموقع بنجاح.' : 'Site settings saved.');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-[#0F172A]">{t('admin.settings')}</h2>
        <button
          type="submit"
          className="rounded-lg bg-[#064E3B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#053E2F]"
        >
          {t('common.save')}
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <h3 className="text-sm font-bold text-[#0F172A] border-b border-slate-100 pb-2">
          {lang === 'ar' ? 'الهوية والشعار' : 'Brand Identity & Logo'}
        </h3>
        <ImageUploader
          label={lang === 'ar' ? 'شعار المؤسسة' : 'Company Logo'}
          values={form.logoUrl ? [form.logoUrl] : []}
          onChange={(urls) => setForm({ ...form, logoUrl: urls[0] || '' })}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">{lang === 'ar' ? 'الاسم بالعربية' : 'Name (AR)'}</label>
            <input value={form.companyNameAr} onChange={(e) => setForm({ ...form, companyNameAr: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{lang === 'ar' ? 'الاسم بالإنجليزية' : 'Name (EN)'}</label>
            <input dir="ltr" value={form.companyNameEn} onChange={(e) => setForm({ ...form, companyNameEn: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{lang === 'ar' ? 'الشعار التسويقي (عربي)' : 'Tagline (AR)'}</label>
            <input value={form.taglineAr} onChange={(e) => setForm({ ...form, taglineAr: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{lang === 'ar' ? 'الشعار التسويقي (إنجليزي)' : 'Tagline (EN)'}</label>
            <input dir="ltr" value={form.taglineEn} onChange={(e) => setForm({ ...form, taglineEn: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{lang === 'ar' ? 'العملة الافتراضية' : 'Default Currency'}</label>
            <input dir="ltr" value={form.defaultCurrency} onChange={(e) => setForm({ ...form, defaultCurrency: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <h3 className="text-sm font-bold text-[#0F172A] border-b border-slate-100 pb-2">
          {lang === 'ar' ? 'بيانات التواصل والموقع' : 'Contact & Location'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">{t('contact.phone')}</label>
            <input dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t('contact.whatsapp')}</label>
            <input dir="ltr" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} placeholder="+..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t('contact.email')}</label>
            <input dir="ltr" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Google Maps Embed URL</label>
            <input dir="ltr" value={form.googleMapsEmbedUrl} onChange={(e) => setForm({ ...form, googleMapsEmbedUrl: e.target.value })} placeholder="https://www.google.com/maps/embed?..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t('contact.address')} (AR)</label>
            <input value={form.addressAr} onChange={(e) => setForm({ ...form, addressAr: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t('contact.address')} (EN)</label>
            <input dir="ltr" value={form.addressEn} onChange={(e) => setForm({ ...form, addressEn: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t('contact.workingHours')} (AR)</label>
            <input value={form.workingHoursAr} onChange={(e) => setForm({ ...form, workingHoursAr: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t('contact.workingHours')} (EN)</label>
            <input dir="ltr" value={form.workingHoursEn} onChange={(e) => setForm({ ...form, workingHoursEn: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <h3 className="text-sm font-bold text-[#0F172A] border-b border-slate-100 pb-2">
          {lang === 'ar' ? 'روابط التواصل الاجتماعي' : 'Social Media Links'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(['facebook', 'instagram', 'linkedin', 'twitter', 'youtube'] as const).map((key) => (
            <div key={key}>
              <label className="block text-xs font-semibold capitalize mb-1">{key}</label>
              <input
                dir="ltr"
                value={form.socialLinks[key]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, [key]: e.target.value },
                  })
                }
                placeholder={`https://${key}.com/...`}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="text-sm font-bold text-[#0F172A] border-b border-slate-100 pb-2">
          {lang === 'ar' ? 'إعدادات تحسين محركات البحث (SEO)' : 'SEO Configuration'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input value={form.seoTitleAr} onChange={(e) => setForm({ ...form, seoTitleAr: e.target.value })} placeholder="SEO Title (AR)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input dir="ltr" value={form.seoTitleEn} onChange={(e) => setForm({ ...form, seoTitleEn: e.target.value })} placeholder="SEO Title (EN)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <textarea rows={2} value={form.seoDescriptionAr} onChange={(e) => setForm({ ...form, seoDescriptionAr: e.target.value })} placeholder="Meta Description (AR)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <textarea rows={2} dir="ltr" value={form.seoDescriptionEn} onChange={(e) => setForm({ ...form, seoDescriptionEn: e.target.value })} placeholder="Meta Description (EN)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
      </div>
    </form>
  );
};
