import React, { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { generateId, generateSlug } from '../../data/repository';
import type { BannerItem, BlogPost, ProjectItem, ServiceItem, Testimonial } from '../../types';
import { ImageUploader } from '../../components/common/MediaUploader';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

type TabKey = 'banners' | 'services' | 'projects' | 'posts' | 'testimonials' | 'about';

export const AdminContentPage: React.FC = () => {
  const {
    db,
    lang,
    upsertBanner,
    upsertService,
    deleteService,
    upsertProject,
    deleteProject,
    upsertPost,
    deletePost,
    upsertTestimonial,
    deleteTestimonial,
    updateAbout,
    showToast,
  } = useApp();
  const { t } = useTranslation();

  const [tab, setTab] = useState<TabKey>('banners');
  const [bannerDraft, setBannerDraft] = useState<BannerItem | null>(null);
  const [serviceDraft, setServiceDraft] = useState<ServiceItem | null>(null);
  const [projectDraft, setProjectDraft] = useState<ProjectItem | null>(null);
  const [postDraft, setPostDraft] = useState<BlogPost | null>(null);
  const [testDraft, setTestDraft] = useState<Testimonial | null>(null);
  const [aboutDraft, setAboutDraft] = useState(db.about);
  const [delTarget, setDelTarget] = useState<{ kind: TabKey; id: string } | null>(null);

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'banners', label: lang === 'ar' ? 'البانر الرئيسي' : 'Hero Banner' },
    { key: 'services', label: t('nav.services') },
    { key: 'projects', label: t('nav.projects') },
    { key: 'posts', label: t('nav.blog') },
    { key: 'testimonials', label: t('home.testimonialsTitle') },
    { key: 'about', label: t('nav.about') },
  ];

  const notifySaved = () => showToast(lang === 'ar' ? 'تم الحفظ بنجاح.' : 'Saved successfully.');

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-[#0F172A]">{t('admin.content')}</h2>

      {/* Segmented Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl bg-white p-1.5 border border-slate-200">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setTab(item.key);
              if (item.key === 'about') setAboutDraft(db.about);
            }}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === item.key
                ? 'bg-[#064E3B] text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Banners */}
      {tab === 'banners' && (
        <div className="space-y-4">
          {db.banners.map((b) => (
            <div key={b.id} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="font-bold text-[#0F172A]">{lang === 'ar' ? b.titleAr : b.titleEn}</div>
                <div className="text-xs text-slate-500 mt-1 line-clamp-2">{lang === 'ar' ? b.subtitleAr : b.subtitleEn}</div>
              </div>
              <button
                type="button"
                onClick={() => setBannerDraft(b)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>{t('common.edit')}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Services */}
      {tab === 'services' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setServiceDraft({
                  id: generateId('srv'),
                  titleAr: '',
                  titleEn: '',
                  descriptionAr: '',
                  descriptionEn: '',
                  detailsAr: '',
                  detailsEn: '',
                  iconName: 'Compass',
                  order: db.services.length + 1,
                  published: true,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#064E3B] px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'إضافة خدمة' : 'Add Service'}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {db.services.map((s) => (
              <div key={s.id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#0F172A]">{lang === 'ar' ? s.titleAr : s.titleEn}</div>
                  <div className="text-xs text-slate-500 mt-1 line-clamp-2">{lang === 'ar' ? s.descriptionAr : s.descriptionEn}</div>
                </div>
                <div className="flex shrink-0">
                  <button type="button" onClick={() => setServiceDraft(s)} className="p-1.5 text-slate-500 hover:text-[#064E3B]"><Pencil className="h-4 w-4" /></button>
                  <button type="button" onClick={() => setDelTarget({ kind: 'services', id: s.id })} className="p-1.5 text-slate-500 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {tab === 'projects' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setProjectDraft({
                  id: generateId('proj'),
                  titleAr: '',
                  titleEn: '',
                  slug: '',
                  locationAr: '',
                  locationEn: '',
                  typeAr: '',
                  typeEn: '',
                  capacityLabel: '',
                  completionDate: new Date().toISOString().slice(0, 7),
                  descriptionAr: '',
                  descriptionEn: '',
                  equipmentAr: [],
                  equipmentEn: [],
                  images: [],
                  published: true,
                  featured: false,
                  createdAt: new Date().toISOString(),
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#064E3B] px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'إضافة مشروع' : 'Add Project'}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {db.projects.map((p) => (
              <div key={p.id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#0F172A]">{lang === 'ar' ? p.titleAr : p.titleEn}</div>
                  <div className="text-xs text-slate-500 mt-1">{p.capacityLabel} · {p.completionDate}</div>
                </div>
                <div className="flex shrink-0">
                  <button type="button" onClick={() => setProjectDraft(p)} className="p-1.5 text-slate-500 hover:text-[#064E3B]"><Pencil className="h-4 w-4" /></button>
                  <button type="button" onClick={() => setDelTarget({ kind: 'projects', id: p.id })} className="p-1.5 text-slate-500 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Blog Posts */}
      {tab === 'posts' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setPostDraft({
                  id: generateId('post'),
                  titleAr: '',
                  titleEn: '',
                  slug: '',
                  categoryAr: 'أدلة تقنية',
                  categoryEn: 'Technical Guides',
                  excerptAr: '',
                  excerptEn: '',
                  contentAr: '',
                  contentEn: '',
                  authorAr: '',
                  authorEn: '',
                  publishedAt: new Date().toISOString().slice(0, 10),
                  published: true,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#064E3B] px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'إضافة مقال' : 'Add Article'}</span>
            </button>
          </div>
          <div className="space-y-3">
            {db.posts.map((post) => (
              <div key={post.id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#0F172A] truncate">{lang === 'ar' ? post.titleAr : post.titleEn}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{lang === 'ar' ? post.categoryAr : post.categoryEn} · {post.publishedAt}</div>
                </div>
                <div className="flex shrink-0">
                  <button type="button" onClick={() => setPostDraft(post)} className="p-1.5 text-slate-500 hover:text-[#064E3B]"><Pencil className="h-4 w-4" /></button>
                  <button type="button" onClick={() => setDelTarget({ kind: 'posts', id: post.id })} className="p-1.5 text-slate-500 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Testimonials */}
      {tab === 'testimonials' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setTestDraft({
                  id: generateId('tst'),
                  clientNameAr: '',
                  clientNameEn: '',
                  roleAr: '',
                  roleEn: '',
                  organizationAr: '',
                  organizationEn: '',
                  quoteAr: '',
                  quoteEn: '',
                  rating: 5,
                  published: true,
                  createdAt: new Date().toISOString(),
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#064E3B] px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'إضافة رأي عميل' : 'Add Testimonial'}</span>
            </button>
          </div>
          {db.testimonials.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
              {t('common.emptySection')}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {db.testimonials.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm">{lang === 'ar' ? item.clientNameAr : item.clientNameEn}</div>
                    <div className="text-xs text-slate-500 mt-1">“{lang === 'ar' ? item.quoteAr : item.quoteEn}”</div>
                  </div>
                  <div className="flex shrink-0">
                    <button type="button" onClick={() => setTestDraft(item)} className="p-1.5 text-slate-500 hover:text-[#064E3B]"><Pencil className="h-4 w-4" /></button>
                    <button type="button" onClick={() => setDelTarget({ kind: 'testimonials', id: item.id })} className="p-1.5 text-slate-500 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* About Editor */}
      {tab === 'about' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateAbout(aboutDraft);
            notifySaved();
          }}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">{lang === 'ar' ? 'نبذة (عربي)' : 'Summary AR'}</label>
              <textarea rows={3} value={aboutDraft.summaryAr} onChange={(e) => setAboutDraft({ ...aboutDraft, summaryAr: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{lang === 'ar' ? 'نبذة (إنجليزي)' : 'Summary EN'}</label>
              <textarea rows={3} dir="ltr" value={aboutDraft.summaryEn} onChange={(e) => setAboutDraft({ ...aboutDraft, summaryEn: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{t('about.vision')} (AR)</label>
              <textarea rows={2} value={aboutDraft.visionAr} onChange={(e) => setAboutDraft({ ...aboutDraft, visionAr: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{t('about.vision')} (EN)</label>
              <textarea rows={2} dir="ltr" value={aboutDraft.visionEn} onChange={(e) => setAboutDraft({ ...aboutDraft, visionEn: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{t('about.mission')} (AR)</label>
              <textarea rows={2} value={aboutDraft.missionAr} onChange={(e) => setAboutDraft({ ...aboutDraft, missionAr: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{t('about.mission')} (EN)</label>
              <textarea rows={2} dir="ltr" value={aboutDraft.missionEn} onChange={(e) => setAboutDraft({ ...aboutDraft, missionEn: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" className="rounded-lg bg-[#064E3B] px-5 py-2.5 text-sm font-semibold text-white">
              {t('common.save')}
            </button>
          </div>
        </form>
      )}

      {/* Banner Modal */}
      {bannerDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertBanner(bannerDraft);
              setBannerDraft(null);
              notifySaved();
            }}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 space-y-4"
          >
            <h3 className="text-lg font-bold">{lang === 'ar' ? 'تعديل البانر الرئيسي' : 'Edit Hero Banner'}</h3>
            <input value={bannerDraft.titleAr} onChange={(e) => setBannerDraft({ ...bannerDraft, titleAr: e.target.value })} placeholder="العنوان بالعربية" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input dir="ltr" value={bannerDraft.titleEn} onChange={(e) => setBannerDraft({ ...bannerDraft, titleEn: e.target.value })} placeholder="Title EN" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <textarea rows={2} value={bannerDraft.subtitleAr} onChange={(e) => setBannerDraft({ ...bannerDraft, subtitleAr: e.target.value })} placeholder="الوصف بالعربية" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <textarea rows={2} dir="ltr" value={bannerDraft.subtitleEn} onChange={(e) => setBannerDraft({ ...bannerDraft, subtitleEn: e.target.value })} placeholder="Subtitle EN" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <ImageUploader
              label={lang === 'ar' ? 'صورة البانر' : 'Banner Image'}
              values={bannerDraft.image ? [bannerDraft.image] : []}
              onChange={(urls) => setBannerDraft({ ...bannerDraft, image: urls[0] || '' })}
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setBannerDraft(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">{t('common.cancel')}</button>
              <button type="submit" className="rounded-lg bg-[#064E3B] px-5 py-2 text-sm font-semibold text-white">{t('common.save')}</button>
            </div>
          </form>
        </div>
      )}

      {/* Service Modal */}
      {serviceDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertService(serviceDraft);
              setServiceDraft(null);
              notifySaved();
            }}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 space-y-4"
          >
            <h3 className="text-lg font-bold">{lang === 'ar' ? 'بيانات الخدمة' : 'Service Details'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required placeholder="عنوان الخدمة (عربي)" value={serviceDraft.titleAr} onChange={(e) => setServiceDraft({ ...serviceDraft, titleAr: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input required dir="ltr" placeholder="Service Title (EN)" value={serviceDraft.titleEn} onChange={(e) => setServiceDraft({ ...serviceDraft, titleEn: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <textarea rows={2} placeholder="وصف الخدمة (عربي)" value={serviceDraft.descriptionAr} onChange={(e) => setServiceDraft({ ...serviceDraft, descriptionAr: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <textarea rows={2} dir="ltr" placeholder="Description (EN)" value={serviceDraft.descriptionEn} onChange={(e) => setServiceDraft({ ...serviceDraft, descriptionEn: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <ImageUploader
              label={lang === 'ar' ? 'صورة الخدمة (اختياري)' : 'Service Image (optional)'}
              values={serviceDraft.image ? [serviceDraft.image] : []}
              onChange={(urls) => setServiceDraft({ ...serviceDraft, image: urls[0] || '' })}
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setServiceDraft(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">{t('common.cancel')}</button>
              <button type="submit" className="rounded-lg bg-[#064E3B] px-5 py-2 text-sm font-semibold text-white">{t('common.save')}</button>
            </div>
          </form>
        </div>
      )}

      {/* Project Modal */}
      {projectDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertProject({ ...projectDraft, slug: projectDraft.slug || generateSlug(projectDraft.titleEn || projectDraft.titleAr) });
              setProjectDraft(null);
              notifySaved();
            }}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 space-y-4"
          >
            <h3 className="text-lg font-bold">{lang === 'ar' ? 'بيانات المشروع' : 'Project Details'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required placeholder="اسم المشروع (عربي)" value={projectDraft.titleAr} onChange={(e) => setProjectDraft({ ...projectDraft, titleAr: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input required dir="ltr" placeholder="Project Name (EN)" value={projectDraft.titleEn} onChange={(e) => setProjectDraft({ ...projectDraft, titleEn: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="الموقع (عربي)" value={projectDraft.locationAr} onChange={(e) => setProjectDraft({ ...projectDraft, locationAr: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input dir="ltr" placeholder="Location (EN)" value={projectDraft.locationEn} onChange={(e) => setProjectDraft({ ...projectDraft, locationEn: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="نوع المشروع (عربي)" value={projectDraft.typeAr} onChange={(e) => setProjectDraft({ ...projectDraft, typeAr: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input dir="ltr" placeholder="Type (EN)" value={projectDraft.typeEn} onChange={(e) => setProjectDraft({ ...projectDraft, typeEn: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="القدرة (مثال 50 kWp)" dir="ltr" value={projectDraft.capacityLabel} onChange={(e) => setProjectDraft({ ...projectDraft, capacityLabel: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech" />
              <input type="month" value={projectDraft.completionDate} onChange={(e) => setProjectDraft({ ...projectDraft, completionDate: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech" />
            </div>
            <textarea rows={2} placeholder="الوصف (عربي)" value={projectDraft.descriptionAr} onChange={(e) => setProjectDraft({ ...projectDraft, descriptionAr: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <textarea rows={2} dir="ltr" placeholder="Description (EN)" value={projectDraft.descriptionEn} onChange={(e) => setProjectDraft({ ...projectDraft, descriptionEn: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <ImageUploader
              multiple
              label={lang === 'ar' ? 'صور المشروع' : 'Project Images'}
              values={projectDraft.images}
              onChange={(images) => setProjectDraft({ ...projectDraft, images })}
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setProjectDraft(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">{t('common.cancel')}</button>
              <button type="submit" className="rounded-lg bg-[#064E3B] px-5 py-2 text-sm font-semibold text-white">{t('common.save')}</button>
            </div>
          </form>
        </div>
      )}

      {/* Post Modal */}
      {postDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertPost({ ...postDraft, slug: postDraft.slug || generateSlug(postDraft.titleEn || postDraft.titleAr) });
              setPostDraft(null);
              notifySaved();
            }}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 space-y-4"
          >
            <h3 className="text-lg font-bold">{lang === 'ar' ? 'بيانات المقال' : 'Article Details'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required placeholder="العنوان (عربي)" value={postDraft.titleAr} onChange={(e) => setPostDraft({ ...postDraft, titleAr: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input required dir="ltr" placeholder="Title (EN)" value={postDraft.titleEn} onChange={(e) => setPostDraft({ ...postDraft, titleEn: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="التصنيف (عربي)" value={postDraft.categoryAr} onChange={(e) => setPostDraft({ ...postDraft, categoryAr: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input dir="ltr" placeholder="Category (EN)" value={postDraft.categoryEn} onChange={(e) => setPostDraft({ ...postDraft, categoryEn: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input type="date" value={postDraft.publishedAt} onChange={(e) => setPostDraft({ ...postDraft, publishedAt: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech" />
              <label className="inline-flex items-center gap-2 text-sm px-2">
                <input type="checkbox" checked={postDraft.published} onChange={(e) => setPostDraft({ ...postDraft, published: e.target.checked })} />
                <span>{t('common.published')}</span>
              </label>
            </div>
            <textarea rows={2} placeholder="ملخص قصير (عربي)" value={postDraft.excerptAr} onChange={(e) => setPostDraft({ ...postDraft, excerptAr: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <textarea rows={2} dir="ltr" placeholder="Short excerpt (EN)" value={postDraft.excerptEn} onChange={(e) => setPostDraft({ ...postDraft, excerptEn: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <textarea rows={4} placeholder="محتوى المقال (عربي)" value={postDraft.contentAr} onChange={(e) => setPostDraft({ ...postDraft, contentAr: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <textarea rows={4} dir="ltr" placeholder="Article content (EN)" value={postDraft.contentEn} onChange={(e) => setPostDraft({ ...postDraft, contentEn: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <ImageUploader
              label={lang === 'ar' ? 'صورة الغلاف' : 'Cover Image'}
              values={postDraft.coverImage ? [postDraft.coverImage] : []}
              onChange={(urls) => setPostDraft({ ...postDraft, coverImage: urls[0] || '' })}
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPostDraft(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">{t('common.cancel')}</button>
              <button type="submit" className="rounded-lg bg-[#064E3B] px-5 py-2 text-sm font-semibold text-white">{t('common.save')}</button>
            </div>
          </form>
        </div>
      )}

      {/* Testimonial Modal */}
      {testDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertTestimonial(testDraft);
              setTestDraft(null);
              notifySaved();
            }}
            className="w-full max-w-xl rounded-2xl bg-white p-6 space-y-4"
          >
            <h3 className="text-lg font-bold">{lang === 'ar' ? 'رأي عميل' : 'Client Testimonial'}</h3>
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="اسم العميل (عربي)" value={testDraft.clientNameAr} onChange={(e) => setTestDraft({ ...testDraft, clientNameAr: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input required dir="ltr" placeholder="Client Name (EN)" value={testDraft.clientNameEn} onChange={(e) => setTestDraft({ ...testDraft, clientNameEn: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="المسمى/الصفة (عربي)" value={testDraft.roleAr} onChange={(e) => setTestDraft({ ...testDraft, roleAr: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <input dir="ltr" placeholder="Role (EN)" value={testDraft.roleEn} onChange={(e) => setTestDraft({ ...testDraft, roleEn: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <textarea required rows={3} placeholder="نص الشهادة (عربي)" value={testDraft.quoteAr} onChange={(e) => setTestDraft({ ...testDraft, quoteAr: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <textarea required rows={3} dir="ltr" placeholder="Quote (EN)" value={testDraft.quoteEn} onChange={(e) => setTestDraft({ ...testDraft, quoteEn: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setTestDraft(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">{t('common.cancel')}</button>
              <button type="submit" className="rounded-lg bg-[#064E3B] px-5 py-2 text-sm font-semibold text-white">{t('common.save')}</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(delTarget)}
        onCancel={() => setDelTarget(null)}
        onConfirm={() => {
          if (!delTarget) return;
          if (delTarget.kind === 'services') deleteService(delTarget.id);
          if (delTarget.kind === 'projects') deleteProject(delTarget.id);
          if (delTarget.kind === 'posts') deletePost(delTarget.id);
          if (delTarget.kind === 'testimonials') deleteTestimonial(delTarget.id);
          setDelTarget(null);
          showToast(lang === 'ar' ? 'تم الحذف.' : 'Deleted.');
        }}
      />
    </div>
  );
};
