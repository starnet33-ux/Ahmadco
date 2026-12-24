import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { generateId, generateSlug } from '../../data/repository';
import type { AvailabilityStatus, Product, ProductSpec } from '../../types';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { SmartImage } from '../../components/common/SmartImage';
import { ImageUploader, PdfUploader } from '../../components/common/MediaUploader';

function createEmptyProduct(defaultCurrency: string, firstCatId: string, firstBrandId: string): Product {
  const now = new Date().toISOString();
  return {
    id: generateId('prod'),
    nameAr: '',
    nameEn: '',
    slug: '',
    shortDescriptionAr: '',
    shortDescriptionEn: '',
    descriptionAr: '',
    descriptionEn: '',
    categoryId: firstCatId,
    brandId: firstBrandId,
    model: '',
    sku: '',
    price: 0,
    discountPrice: null,
    currency: defaultCurrency,
    showPrice: true,
    images: [],
    datasheetUrl: undefined,
    datasheetName: undefined,
    specifications: [],
    powerWatts: undefined,
    voltage: '',
    capacity: '',
    efficiency: '',
    warrantyAr: '',
    warrantyEn: '',
    availability: 'in_stock',
    stock: 0,
    featured: false,
    published: true,
    isDemo: false,
    createdAt: now,
    updatedAt: now,
  };
}

export const AdminProductsPage: React.FC = () => {
  const { db, lang, upsertProduct, deleteProduct, showToast } = useApp();
  const { t } = useTranslation();

  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.products.filter((p) => {
      if (!q) return true;
      return [p.nameAr, p.nameEn, p.sku, p.model].join(' ').toLowerCase().includes(q);
    });
  }, [db.products, query]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.nameAr.trim() || !editing.nameEn.trim()) {
      showToast(
        lang === 'ar'
          ? 'يرجى إدخال اسم المنتج باللغتين العربية والإنجليزية.'
          : 'Please enter the product name in both Arabic and English.',
        'error'
      );
      return;
    }
    const finalSlug = editing.slug.trim() || generateSlug(editing.nameEn || editing.nameAr);
    upsertProduct({ ...editing, slug: finalSlug });
    setEditing(null);
    showToast(lang === 'ar' ? 'تم حفظ المنتج بنجاح.' : 'Product saved successfully.');
  };

  const addSpec = () => {
    if (!editing) return;
    const next: ProductSpec = {
      id: generateId('spec'),
      labelAr: '',
      labelEn: '',
      valueAr: '',
      valueEn: '',
    };
    setEditing({ ...editing, specifications: [...editing.specifications, next] });
  };

  const updateSpec = (id: string, patch: Partial<ProductSpec>) => {
    if (!editing) return;
    setEditing({
      ...editing,
      specifications: editing.specifications.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  };

  const removeSpec = (id: string) => {
    if (!editing) return;
    setEditing({
      ...editing,
      specifications: editing.specifications.filter((s) => s.id !== id),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-[#0F172A]">{t('admin.products')}</h2>
        <button
          type="button"
          onClick={() =>
            setEditing(
              createEmptyProduct(
                db.settings.defaultCurrency,
                db.categories[0]?.id || '',
                db.brands[0]?.id || ''
              )
            )
          }
          className="inline-flex items-center gap-2 rounded-lg bg-[#064E3B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#053E2F]"
        >
          <Plus className="h-4 w-4" />
          <span>{lang === 'ar' ? 'إضافة منتج جديد' : 'Add Product'}</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3.5 h-4 w-4 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('products.searchPlaceholder')}
          className="w-full rounded-lg border border-slate-300 bg-white py-2 ps-10 pe-4 text-sm"
        />
      </div>

      {/* Products Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F3F4F6]/70 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-4 text-start font-semibold">{lang === 'ar' ? 'المنتج' : 'Product'}</th>
                <th className="py-3 px-3 text-start font-semibold">SKU</th>
                <th className="py-3 px-3 text-start font-semibold">{lang === 'ar' ? 'السعر' : 'Price'}</th>
                <th className="py-3 px-3 text-start font-semibold">{t('common.status')}</th>
                <th className="py-3 px-3 text-end font-semibold">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                    {t('common.noResults')}
                  </td>
                </tr>
              ) : (
                filtered.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <div className="h-11 w-14 overflow-hidden rounded-md bg-[#F3F4F6] shrink-0">
                          <SmartImage
                            src={product.images[0]}
                            alt={product.nameAr}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-[#0F172A] truncate">
                            {lang === 'ar' ? product.nameAr : product.nameEn}
                          </div>
                          <div className="text-xs text-slate-500">
                            {product.published ? t('common.published') : t('common.draft')}
                            {product.featured ? ` · ${t('common.featured')}` : ''}
                            {product.isDemo ? ` · ${t('common.demoBadge')}` : ''}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-tech text-xs text-slate-600">{product.sku || '—'}</td>
                    <td className="py-3 px-3 font-tech text-xs font-semibold text-[#0F172A]">
                      {product.showPrice ? `${product.discountPrice || product.price} ${product.currency}` : t('common.contactForPrice')}
                    </td>
                    <td className="py-3 px-3 text-xs font-medium text-slate-600">
                      {product.availability === 'in_stock'
                        ? t('common.inStock')
                        : product.availability === 'on_order'
                        ? t('common.onOrder')
                        : t('common.outOfStock')}
                    </td>
                    <td className="py-3 px-3 text-end whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setEditing(product)}
                        className="inline-flex rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-[#064E3B]"
                        aria-label={t('common.edit')}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(product)}
                        className="inline-flex rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                        aria-label={t('common.delete')}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleSave}
            className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-slate-200"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <h3 className="text-lg font-bold text-[#0F172A]">
                {db.products.some((p) => p.id === editing.id)
                  ? lang === 'ar' ? 'تعديل المنتج' : 'Edit Product'
                  : lang === 'ar' ? 'إضافة منتج جديد' : 'New Product'}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-1.5 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">{lang === 'ar' ? 'اسم المنتج (عربي) *' : 'Product Name (AR) *'}</label>
                  <input
                    required
                    value={editing.nameAr}
                    onChange={(e) => setEditing({ ...editing, nameAr: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{lang === 'ar' ? 'اسم المنتج (إنجليزي) *' : 'Product Name (EN) *'}</label>
                  <input
                    required
                    dir="ltr"
                    value={editing.nameEn}
                    onChange={(e) => setEditing({ ...editing, nameEn: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Slug</label>
                  <input
                    dir="ltr"
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    placeholder="auto-generated"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t('products.category')}</label>
                  <select
                    value={editing.categoryId}
                    onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">—</option>
                    {db.categories.map((c) => (
                      <option key={c.id} value={c.id}>{lang === 'ar' ? c.nameAr : c.nameEn}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t('products.brand')}</label>
                  <select
                    value={editing.brandId}
                    onChange={(e) => setEditing({ ...editing, brandId: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">—</option>
                    {db.brands.map((b) => (
                      <option key={b.id} value={b.id}>{lang === 'ar' ? b.nameAr : b.nameEn}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">SKU</label>
                  <input
                    dir="ltr"
                    value={editing.sku}
                    onChange={(e) => setEditing({ ...editing, sku: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t('products.model')}</label>
                  <input
                    dir="ltr"
                    value={editing.model}
                    onChange={(e) => setEditing({ ...editing, model: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{lang === 'ar' ? 'السعر' : 'Price'}</label>
                  <input
                    type="number"
                    min="0"
                    value={editing.price}
                    onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{lang === 'ar' ? 'سعر الخصم' : 'Discount Price'}</label>
                  <input
                    type="number"
                    min="0"
                    value={editing.discountPrice ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        discountPrice: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">{t('common.currency')}</label>
                  <input
                    dir="ltr"
                    value={editing.currency}
                    onChange={(e) => setEditing({ ...editing, currency: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t('products.power')} (W)</label>
                  <input
                    type="number"
                    min="0"
                    value={editing.powerWatts ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        powerWatts: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t('products.voltage')}</label>
                  <input
                    dir="ltr"
                    value={editing.voltage || ''}
                    onChange={(e) => setEditing({ ...editing, voltage: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t('products.availability')}</label>
                  <select
                    value={editing.availability}
                    onChange={(e) =>
                      setEditing({ ...editing, availability: e.target.value as AvailabilityStatus })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
                  >
                    <option value="in_stock">{t('common.inStock')}</option>
                    <option value="on_order">{t('common.onOrder')}</option>
                    <option value="out_of_stock">{t('common.outOfStock')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t('products.stock')}</label>
                  <input
                    type="number"
                    min="0"
                    value={editing.stock}
                    onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 text-sm">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.showPrice}
                    onChange={(e) => setEditing({ ...editing, showPrice: e.target.checked })}
                    className="rounded border-slate-300 text-[#064E3B]"
                  />
                  <span>{lang === 'ar' ? 'إظهار السعر للزوار' : 'Show price publicly'}</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  />
                  <span>{t('common.featured')}</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.published}
                    onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                  />
                  <span>{t('common.published')}</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">{lang === 'ar' ? 'وصف مختصر (عربي)' : 'Short Desc (AR)'}</label>
                  <textarea
                    rows={2}
                    value={editing.shortDescriptionAr}
                    onChange={(e) => setEditing({ ...editing, shortDescriptionAr: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{lang === 'ar' ? 'وصف مختصر (إنجليزي)' : 'Short Desc (EN)'}</label>
                  <textarea
                    rows={2}
                    dir="ltr"
                    value={editing.shortDescriptionEn}
                    onChange={(e) => setEditing({ ...editing, shortDescriptionEn: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">{lang === 'ar' ? 'وصف تفصيلي (عربي)' : 'Full Desc (AR)'}</label>
                  <textarea
                    rows={3}
                    value={editing.descriptionAr}
                    onChange={(e) => setEditing({ ...editing, descriptionAr: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{lang === 'ar' ? 'وصف تفصيلي (إنجليزي)' : 'Full Desc (EN)'}</label>
                  <textarea
                    rows={3}
                    dir="ltr"
                    value={editing.descriptionEn}
                    onChange={(e) => setEditing({ ...editing, descriptionEn: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <ImageUploader
                multiple
                values={editing.images}
                label={lang === 'ar' ? 'صور المنتج' : 'Product Images'}
                onChange={(images) => setEditing({ ...editing, images })}
              />

              <PdfUploader
                url={editing.datasheetUrl}
                name={editing.datasheetName}
                label={lang === 'ar' ? 'ملف المواصفات الفنية PDF' : 'Datasheet PDF'}
                onChange={(datasheetUrl, datasheetName) =>
                  setEditing({ ...editing, datasheetUrl, datasheetName })
                }
              />

              {/* Dynamic Specifications */}
              <div className="space-y-3 border-t border-slate-200 pt-5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#0F172A]">{t('products.specifications')}</h4>
                  <button
                    type="button"
                    onClick={addSpec}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
                  >
                    + {lang === 'ar' ? 'إضافة مواصفة' : 'Add Spec'}
                  </button>
                </div>
                {editing.specifications.map((spec) => (
                  <div key={spec.id} className="grid grid-cols-1 sm:grid-cols-9 gap-2 items-center">
                    <input
                      placeholder={lang === 'ar' ? 'الخاصية (عربي)' : 'Label AR'}
                      value={spec.labelAr}
                      onChange={(e) => updateSpec(spec.id, { labelAr: e.target.value })}
                      className="sm:col-span-2 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      placeholder="Label EN"
                      dir="ltr"
                      value={spec.labelEn}
                      onChange={(e) => updateSpec(spec.id, { labelEn: e.target.value })}
                      className="sm:col-span-2 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      placeholder={lang === 'ar' ? 'القيمة (عربي)' : 'Value AR'}
                      value={spec.valueAr}
                      onChange={(e) => updateSpec(spec.id, { valueAr: e.target.value })}
                      className="sm:col-span-2 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      placeholder="Value EN"
                      dir="ltr"
                      value={spec.valueEn}
                      onChange={(e) => updateSpec(spec.id, { valueEn: e.target.value })}
                      className="sm:col-span-2 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => removeSpec(spec.id)}
                      className="sm:col-span-1 rounded-md p-1.5 text-red-500 hover:bg-red-50 justify-self-end"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#064E3B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#053E2F]"
              >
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
          if (deleteTarget) {
            deleteProduct(deleteTarget.id);
            showToast(lang === 'ar' ? 'تم حذف المنتج.' : 'Product deleted.');
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
