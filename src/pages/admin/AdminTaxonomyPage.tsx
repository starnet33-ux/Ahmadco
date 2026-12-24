import React, { useState } from 'react';
import { Plus, Trash2, Pencil } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { generateId, generateSlug } from '../../data/repository';
import type { Brand, Category } from '../../types';
import { ImageUploader } from '../../components/common/MediaUploader';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { SmartImage } from '../../components/common/SmartImage';

export const AdminTaxonomyPage: React.FC = () => {
  const { db, lang, upsertCategory, deleteCategory, upsertBrand, deleteBrand, showToast } = useApp();
  const { t } = useTranslation();

  const [catForm, setCatForm] = useState<Category | null>(null);
  const [brandForm, setBrandForm] = useState<Brand | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ kind: 'cat' | 'brand'; id: string } | null>(null);

  const saveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm || !catForm.nameAr.trim() || !catForm.nameEn.trim()) return;
    upsertCategory({ ...catForm, slug: catForm.slug || generateSlug(catForm.nameEn) });
    setCatForm(null);
    showToast(lang === 'ar' ? 'تم حفظ التصنيف.' : 'Category saved.');
  };

  const saveBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandForm || !brandForm.nameAr.trim() || !brandForm.nameEn.trim()) return;
    upsertBrand({ ...brandForm, slug: brandForm.slug || generateSlug(brandForm.nameEn) });
    setBrandForm(null);
    showToast(lang === 'ar' ? 'تم حفظ العلامة التجارية.' : 'Brand saved.');
  };

  return (
    <div className="space-y-10">
      {/* Categories */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-[#0F172A]">{lang === 'ar' ? 'التصنيفات' : 'Categories'}</h2>
          <button
            type="button"
            onClick={() =>
              setCatForm({
                id: generateId('cat'),
                nameAr: '',
                nameEn: '',
                slug: '',
                descriptionAr: '',
                descriptionEn: '',
                order: db.categories.length + 1,
                published: true,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#064E3B] px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'إضافة تصنيف' : 'Add Category'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...db.categories]
            .sort((a, b) => a.order - b.order)
            .map((cat) => (
              <div key={cat.id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-tech text-slate-400">#{cat.order}</div>
                  <div className="font-bold text-[#0F172A] text-sm truncate">
                    {lang === 'ar' ? cat.nameAr : cat.nameEn}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                    {lang === 'ar' ? cat.descriptionAr : cat.descriptionEn}
                  </div>
                </div>
                <div className="flex shrink-0">
                  <button type="button" onClick={() => setCatForm(cat)} className="p-1.5 text-slate-500 hover:text-[#064E3B]">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => setDeleteTarget({ kind: 'cat', id: cat.id })} className="p-1.5 text-slate-500 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* Brands */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-[#0F172A]">{lang === 'ar' ? 'العلامات التجارية' : 'Brands'}</h2>
          <button
            type="button"
            onClick={() =>
              setBrandForm({
                id: generateId('brand'),
                nameAr: '',
                nameEn: '',
                slug: '',
                order: db.brands.length + 1,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#064E3B] px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'إضافة علامة' : 'Add Brand'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...db.brands]
            .sort((a, b) => a.order - b.order)
            .map((brand) => (
              <div key={brand.id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {brand.logo && (
                    <SmartImage src={brand.logo} alt={brand.nameEn} className="h-8 w-8 object-contain shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[#0F172A] truncate">
                      {lang === 'ar' ? brand.nameAr : brand.nameEn}
                    </div>
                    <div className="text-xs font-tech text-slate-400">#{brand.order}</div>
                  </div>
                </div>
                <div className="flex shrink-0">
                  <button type="button" onClick={() => setBrandForm(brand)} className="p-1.5 text-slate-500 hover:text-[#064E3B]">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => setDeleteTarget({ kind: 'brand', id: brand.id })} className="p-1.5 text-slate-500 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* Category Modal */}
      {catForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 p-4">
          <form onSubmit={saveCategory} className="w-full max-w-lg rounded-2xl bg-white p-6 space-y-4">
            <h3 className="text-lg font-bold">{lang === 'ar' ? 'بيانات التصنيف' : 'Category Details'}</h3>
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder={lang === 'ar' ? 'الاسم بالعربية' : 'Name AR'}
                value={catForm.nameAr}
                onChange={(e) => setCatForm({ ...catForm, nameAr: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                dir="ltr"
                placeholder="Name EN"
                value={catForm.nameEn}
                onChange={(e) => setCatForm({ ...catForm, nameEn: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <textarea
              placeholder={lang === 'ar' ? 'وصف بالعربية' : 'Description AR'}
              value={catForm.descriptionAr}
              onChange={(e) => setCatForm({ ...catForm, descriptionAr: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              rows={2}
            />
            <textarea
              dir="ltr"
              placeholder="Description EN"
              value={catForm.descriptionEn}
              onChange={(e) => setCatForm({ ...catForm, descriptionEn: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              rows={2}
            />
            <div className="flex items-center gap-4">
              <input
                type="number"
                value={catForm.order}
                onChange={(e) => setCatForm({ ...catForm, order: Number(e.target.value) })}
                className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech"
              />
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={catForm.published}
                  onChange={(e) => setCatForm({ ...catForm, published: e.target.checked })}
                />
                <span>{t('common.published')}</span>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCatForm(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
                {t('common.cancel')}
              </button>
              <button type="submit" className="rounded-lg bg-[#064E3B] px-4 py-2 text-sm font-semibold text-white">
                {t('common.save')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Brand Modal */}
      {brandForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 p-4">
          <form onSubmit={saveBrand} className="w-full max-w-lg rounded-2xl bg-white p-6 space-y-4">
            <h3 className="text-lg font-bold">{lang === 'ar' ? 'بيانات العلامة التجارية' : 'Brand Details'}</h3>
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder={lang === 'ar' ? 'الاسم بالعربية' : 'Name AR'}
                value={brandForm.nameAr}
                onChange={(e) => setBrandForm({ ...brandForm, nameAr: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                required
                dir="ltr"
                placeholder="Name EN"
                value={brandForm.nameEn}
                onChange={(e) => setBrandForm({ ...brandForm, nameEn: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <input
              type="number"
              value={brandForm.order}
              onChange={(e) => setBrandForm({ ...brandForm, order: Number(e.target.value) })}
              className="w-28 rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech"
            />
            <ImageUploader
              label={lang === 'ar' ? 'شعار العلامة التجارية' : 'Brand Logo'}
              values={brandForm.logo ? [brandForm.logo] : []}
              onChange={(urls) => setBrandForm({ ...brandForm, logo: urls[0] || '' })}
            />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setBrandForm(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
                {t('common.cancel')}
              </button>
              <button type="submit" className="rounded-lg bg-[#064E3B] px-4 py-2 text-sm font-semibold text-white">
                {t('common.save')}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget?.kind === 'cat') deleteCategory(deleteTarget.id);
          if (deleteTarget?.kind === 'brand') deleteBrand(deleteTarget.id);
          setDeleteTarget(null);
          showToast(lang === 'ar' ? 'تم الحذف.' : 'Deleted.');
        }}
      />
    </div>
  );
};
