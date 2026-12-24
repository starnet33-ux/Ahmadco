import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Phone, Mail, MapPin, Clock, MessageCircle, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { SEOHead } from '../../components/common/SEOHead';

const messageSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(6),
  subject: z.string().min(2),
  message: z.string().min(8),
});

const quoteSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(6),
  company: z.string().optional(),
  city: z.string().optional(),
  projectType: z.enum(['residential', 'commercial', 'agricultural', 'industrial', 'product']),
  estimatedLoadKw: z.string().optional(),
  details: z.string().min(8),
});

type MessageFormValues = z.infer<typeof messageSchema>;
type QuoteFormValues = z.infer<typeof quoteSchema>;

export const ContactPage: React.FC = () => {
  const { lang, db, submitContactMessage, submitQuotationRequest, showToast } = useApp();
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') === 'quote' ? 'quote' : 'message';
  const prefilledProductId = searchParams.get('productId') || '';
  const prefilledLoadKw = searchParams.get('loadKw') || '';
  const linkedProduct = db.products.find((p) => p.id === prefilledProductId);

  const [tab, setTab] = useState<'message' | 'quote'>(initialTab);
  const [submittedState, setSubmittedState] = useState<string | null>(null);

  const msgForm = useForm<MessageFormValues>({
    resolver: zodResolver(messageSchema),
  });

  const quoteForm = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      projectType: linkedProduct ? 'product' : 'residential',
      estimatedLoadKw: prefilledLoadKw,
      details: linkedProduct
        ? lang === 'ar'
          ? `أرغب في عرض سعر للمنتج: ${linkedProduct.nameAr} (${linkedProduct.sku})`
          : `Requesting a quotation for: ${linkedProduct.nameEn} (${linkedProduct.sku})`
        : prefilledLoadKw
        ? lang === 'ar'
          ? `نتيجة حاسبة الطاقة المبدئية: قدرة ألواح تقديرية ${prefilledLoadKw} kWp.`
          : `Estimated from Solar Calculator: approx. ${prefilledLoadKw} kWp solar array.`
        : '',
    },
  });

  const onMessageSubmit = (values: MessageFormValues) => {
    submitContactMessage(values);
    msgForm.reset();
    setSubmittedState(t('contact.messageSuccess'));
    showToast(t('contact.messageSuccess'));
  };

  const onQuoteSubmit = (values: QuoteFormValues) => {
    submitQuotationRequest({
      name: values.name,
      email: values.email,
      phone: values.phone,
      company: values.company,
      city: values.city,
      projectType: values.projectType,
      productId: linkedProduct?.id,
      productName: linkedProduct
        ? lang === 'ar'
          ? linkedProduct.nameAr
          : linkedProduct.nameEn
        : undefined,
      estimatedLoadKw: values.estimatedLoadKw ? Number(values.estimatedLoadKw) : undefined,
      details: values.details,
    });
    quoteForm.reset();
    setSubmittedState(t('contact.quoteSuccess'));
    showToast(t('contact.quoteSuccess'));
  };

  const address = lang === 'ar' ? db.settings.addressAr : db.settings.addressEn;
  const hours = lang === 'ar' ? db.settings.workingHoursAr : db.settings.workingHoursEn;
  const cleanWhatsapp = db.settings.whatsapp.replace(/[^\d]/g, '');

  const hasMap =
    db.settings.googleMapsEmbedUrl &&
    /^https:\/\/(www\.)?google\.com\/maps\/embed/.test(db.settings.googleMapsEmbedUrl);

  return (
    <div className="bg-white py-12 lg:py-16">
      <SEOHead title={t('contact.title')} description={t('contact.subtitle')} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
            {t('contact.title')}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            {t('contact.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Info Panel */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-slate-200 bg-[#F3F4F6]/45 p-6 space-y-5">
              <h2 className="text-lg font-bold text-[#0F172A]">{t('contact.infoTitle')}</h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-[#064E3B] mt-1 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">{t('contact.phone')}</div>
                    <div className="font-semibold text-[#0F172A] font-tech" dir="ltr">
                      {db.settings.phone || t('contact.notConfigured')}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageCircle className="h-4 w-4 text-[#10B981] mt-1 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">{t('contact.whatsapp')}</div>
                    {cleanWhatsapp ? (
                      <a
                        href={`https://wa.me/${cleanWhatsapp}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        dir="ltr"
                        className="font-semibold text-[#064E3B] hover:underline font-tech"
                      >
                        {db.settings.whatsapp}
                      </a>
                    ) : (
                      <div className="text-slate-500 text-xs">{t('contact.notConfigured')}</div>
                    )}
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[#064E3B] mt-1 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">{t('contact.email')}</div>
                    <div className="font-medium text-[#0F172A]" dir="ltr">
                      {db.settings.email || t('contact.notConfigured')}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#064E3B] mt-1 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">{t('contact.address')}</div>
                    <div className="font-medium text-[#0F172A]">
                      {address || t('contact.notConfigured')}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-[#064E3B] mt-1 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">{t('contact.workingHours')}</div>
                    <div className="font-medium text-[#0F172A]">
                      {hours || t('contact.notConfigured')}
                    </div>
                  </div>
                </div>
              </div>

              {Object.values(db.settings.socialLinks).some(Boolean) && (
                <div className="pt-4 border-t border-slate-200">
                  <div className="text-xs font-semibold text-slate-600 mb-2">
                    {t('contact.social')}
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs font-semibold text-[#064E3B]">
                    {Object.entries(db.settings.socialLinks).map(([key, url]) =>
                      url ? (
                        <a
                          key={key}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="capitalize hover:underline"
                        >
                          {key}
                        </a>
                      ) : null
                    )}
                  </div>
                </div>
              )}
            </div>

            {hasMap && (
              <div className="overflow-hidden rounded-xl border border-slate-200 aspect-[16/10]">
                <iframe
                  title={t('contact.address')}
                  src={db.settings.googleMapsEmbedUrl}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          {/* Forms Column */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="flex border-b border-slate-200 bg-[#F3F4F6]/60 p-1.5 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setTab('message');
                    setSubmittedState(null);
                  }}
                  className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-colors ${
                    tab === 'message'
                      ? 'bg-white text-[#064E3B] shadow-sm'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {t('contact.tabMessage')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('quote');
                    setSubmittedState(null);
                  }}
                  className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-colors ${
                    tab === 'quote'
                      ? 'bg-white text-[#064E3B] shadow-sm'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {t('contact.tabQuote')}
                </button>
              </div>

              <div className="p-6 sm:p-8">
                {submittedState && (
                  <div className="mb-6 flex items-start gap-3 rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-sm text-[#064E3B]">
                    <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-[#10B981]" />
                    <span>{submittedState}</span>
                  </div>
                )}

                {tab === 'message' ? (
                  <form onSubmit={msgForm.handleSubmit(onMessageSubmit)} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                          {t('contact.fullName')} *
                        </label>
                        <input
                          {...msgForm.register('name')}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                          {t('contact.phone')} *
                        </label>
                        <input
                          {...msgForm.register('phone')}
                          dir="ltr"
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-tech"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                          {t('contact.email')} *
                        </label>
                        <input
                          type="email"
                          dir="ltr"
                          {...msgForm.register('email')}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                          {t('contact.subject')} *
                        </label>
                        <input
                          {...msgForm.register('subject')}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                        {t('contact.message')} *
                      </label>
                      <textarea
                        rows={4}
                        {...msgForm.register('message')}
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    {Object.keys(msgForm.formState.errors).length > 0 && (
                      <p className="text-xs text-red-600">{t('contact.validationError')}</p>
                    )}

                    <button
                      type="submit"
                      className="rounded-lg bg-[#064E3B] px-6 py-3 text-sm font-bold text-white hover:bg-[#053E2F] transition-colors"
                    >
                      {t('contact.sendMessage')}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={quoteForm.handleSubmit(onQuoteSubmit)} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                          {t('contact.fullName')} *
                        </label>
                        <input
                          {...quoteForm.register('name')}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                          {t('contact.phone')} *
                        </label>
                        <input
                          {...quoteForm.register('phone')}
                          dir="ltr"
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-tech"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                          {t('contact.email')} *
                        </label>
                        <input
                          type="email"
                          dir="ltr"
                          {...quoteForm.register('email')}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                          {t('contact.company')}
                        </label>
                        <input
                          {...quoteForm.register('company')}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                          {t('contact.projectType')}
                        </label>
                        <select
                          {...quoteForm.register('projectType')}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
                        >
                          <option value="residential">{t('contact.types.residential')}</option>
                          <option value="commercial">{t('contact.types.commercial')}</option>
                          <option value="agricultural">{t('contact.types.agricultural')}</option>
                          <option value="industrial">{t('contact.types.industrial')}</option>
                          <option value="product">{t('contact.types.product')}</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                          {t('contact.city')}
                        </label>
                        <input
                          {...quoteForm.register('city')}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                          {t('contact.estimatedLoad')}
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          {...quoteForm.register('estimatedLoadKw')}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-tech"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                        {t('contact.projectDetails')} *
                      </label>
                      <textarea
                        rows={4}
                        {...quoteForm.register('details')}
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    {Object.keys(quoteForm.formState.errors).length > 0 && (
                      <p className="text-xs text-red-600">{t('contact.validationError')}</p>
                    )}

                    <button
                      type="submit"
                      className="rounded-lg bg-[#064E3B] px-6 py-3 text-sm font-bold text-white hover:bg-[#053E2F] transition-colors"
                    >
                      {t('contact.submitQuote')}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
