import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FileText, MessageCircle, ArrowRight, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { getMediaFile } from '../../data/mediaStore';
import { SEOHead } from '../../components/common/SEOHead';
import { SmartImage } from '../../components/common/SmartImage';
import { ProductCard } from '../../components/common/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, db, showToast } = useApp();
  const { t } = useTranslation();
  const [selectedIdx, setSelectedIdx] = useState(0);

  const product = db.products.find((p) => p.slug === slug && p.published);
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center">
        <SEOHead title={t('products.notFound')} noIndex />
        <h1 className="text-2xl font-bold text-[#0F172A]">{t('products.notFound')}</h1>
        <Link
          to={`/${lang}/products`}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#064E3B] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <BackIcon className="h-4 w-4" />
          <span>{t('products.backToCatalog')}</span>
        </Link>
      </div>
    );
  }

  const name = lang === 'ar' ? product.nameAr : product.nameEn;
  const shortDesc = lang === 'ar' ? product.shortDescriptionAr : product.shortDescriptionEn;
  const fullDesc = lang === 'ar' ? product.descriptionAr : product.descriptionEn;
  const warranty = lang === 'ar' ? product.warrantyAr : product.warrantyEn;

  const category = db.categories.find((c) => c.id === product.categoryId);
  const brand = db.brands.find((b) => b.id === product.brandId);

  const hasDiscount =
    product.showPrice &&
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const availabilityText =
    product.availability === 'in_stock'
      ? t('common.inStock')
      : product.availability === 'on_order'
      ? t('common.onOrder')
      : t('common.outOfStock');

  const cleanWhatsapp = db.settings.whatsapp.replace(/[^\d]/g, '');
  const whatsappMessage = encodeURIComponent(
    lang === 'ar'
      ? `مرحباً، أود الاستفسار عن المنتج: ${product.nameAr} (${product.sku})`
      : `Hello, I would like to inquire about: ${product.nameEn} (${product.sku})`
  );

  const related = db.products
    .filter((p) => p.published && p.id !== product.id && p.categoryId === product.categoryId)
    .slice(0, 3);

  const handleDownloadPdf = async () => {
    if (!product.datasheetUrl) return;
    const data = await getMediaFile(product.datasheetUrl);
    if (!data) {
      showToast(lang === 'ar' ? 'تعذر تحميل الملف.' : 'Unable to load datasheet.', 'error');
      return;
    }
    const a = document.createElement('a');
    a.href = data;
    a.download = product.datasheetName || `${product.slug}.pdf`;
    a.click();
  };

  const quickSpecs = [
    { label: t('products.model'), value: product.model },
    { label: t('products.sku'), value: product.sku },
    { label: t('products.power'), value: product.powerWatts ? `${product.powerWatts} W` : '' },
    { label: t('products.voltage'), value: product.voltage || '' },
    { label: t('products.capacity'), value: product.capacity || '' },
    { label: t('products.efficiency'), value: product.efficiency || '' },
    { label: t('products.warranty'), value: warranty },
  ].filter((s) => s.value && s.value !== '—');

  return (
    <div className="bg-white py-10 lg:py-16">
      <SEOHead
        title={name}
        description={shortDesc}
        schemaJson={{
          '@type': 'Product',
          name,
          description: shortDesc,
          sku: product.sku,
          model: product.model,
          ...(brand ? { brand: { '@type': 'Brand', name: lang === 'ar' ? brand.nameAr : brand.nameEn } } : {}),
        }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-8 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <Link to={`/${lang}/products`} className="hover:text-[#064E3B] inline-flex items-center gap-1">
            <BackIcon className="h-3.5 w-3.5" />
            <span>{t('products.backToCatalog')}</span>
          </Link>
          {category && (
            <>
              <span aria-hidden="true">/</span>
              <Link to={`/${lang}/products?category=${category.id}`} className="hover:text-[#064E3B]">
                {lang === 'ar' ? category.nameAr : category.nameEn}
              </Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="text-[#0F172A] font-medium">{name}</span>
        </nav>

        {/* Contiguous PDP Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 bg-[#F3F4F6]">
              <SmartImage
                src={product.images[selectedIdx] || product.images[0]}
                alt={name}
                priority
                fallbackText={name}
                className="h-full w-full object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`h-20 w-24 shrink-0 overflow-hidden rounded-lg border transition-colors ${
                      selectedIdx === idx
                        ? 'border-[#064E3B] ring-2 ring-[#10B981]/30'
                        : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <SmartImage src={img} alt={`${name} ${idx + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Purchase / Inquiry Module */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                {brand && <span>{lang === 'ar' ? brand.nameAr : brand.nameEn}</span>}
                {brand && category && <span aria-hidden="true">·</span>}
                {category && <span>{lang === 'ar' ? category.nameAr : category.nameEn}</span>}
                {product.isDemo && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#B45309] font-semibold">{t('common.demoBadge')}</span>
                  </>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                {name}
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">{shortDesc}</p>
            </div>

            {/* Price & Availability */}
            <div className="rounded-xl border border-slate-200 bg-[#F3F4F6]/45 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                {product.showPrice && product.price > 0 ? (
                  <div className="flex items-baseline gap-3">
                    <span className="text-2xl font-bold text-[#0F172A] font-tech">
                      {hasDiscount ? product.discountPrice!.toLocaleString() : product.price.toLocaleString()}{' '}
                      <span className="text-sm font-medium text-slate-500">{product.currency}</span>
                    </span>
                    {hasDiscount && (
                      <span className="text-sm text-slate-400 line-through font-tech">
                        {product.price.toLocaleString()} {product.currency}
                      </span>
                    )}
                  </div>
                ) : (
                  <span className="text-lg font-bold text-[#064E3B]">
                    {t('common.contactForPrice')}
                  </span>
                )}
              </div>
              <div className="text-sm font-semibold text-[#064E3B]">
                {availabilityText}
                {product.availability === 'in_stock' && product.stock > 0 && (
                  <span className="text-xs font-normal text-slate-500 ms-2 font-tech">
                    ({product.stock})
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to={`/${lang}/contact?tab=quote&productId=${product.id}`}
                className="flex-1 rounded-lg bg-[#064E3B] px-5 py-3 text-center text-sm font-bold text-white hover:bg-[#053E2F] transition-colors"
              >
                {t('products.requestQuoteProduct')}
              </Link>
              {cleanWhatsapp && (
                <a
                  href={`https://wa.me/${cleanWhatsapp}?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#10B981] px-5 py-3 text-sm font-bold text-[#0F172A] hover:bg-[#0EA572] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t('common.whatsappInquiry')}</span>
                </a>
              )}
            </div>

            {product.datasheetUrl && (
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:border-[#064E3B] hover:text-[#064E3B] transition-colors"
              >
                <FileText className="h-4 w-4" />
                <span>{t('common.downloadPdf')}</span>
              </button>
            )}

            {/* Quick Key Facts */}
            {quickSpecs.length > 0 && (
              <div className="border-t border-slate-200 pt-6">
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                  {quickSpecs.map((spec) => (
                    <div key={spec.label} className="flex items-center justify-between border-b border-slate-100 pb-2 gap-3">
                      <dt className="text-slate-500">{spec.label}</dt>
                      <dd className="font-semibold text-[#0F172A] font-tech text-end">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>

        {/* Full Description & Technical Specifications Table */}
        <div className="mt-14 pt-12 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-xl font-bold text-[#0F172A]">{t('products.description')}</h2>
            <p className="text-[15px] leading-relaxed text-slate-600 whitespace-pre-line">
              {fullDesc}
            </p>
          </div>

          {product.specifications.length > 0 && (
            <div className="lg:col-span-6 space-y-4">
              <h2 className="text-xl font-bold text-[#0F172A]">{t('products.specifications')}</h2>
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-slate-200">
                    {product.specifications.map((spec) => (
                      <tr key={spec.id} className="odd:bg-slate-50/70">
                        <th className="py-3 px-4 text-start font-medium text-slate-600 w-2/5">
                          {lang === 'ar' ? spec.labelAr : spec.labelEn}
                        </th>
                        <td className="py-3 px-4 font-semibold text-[#0F172A] font-tech">
                          {lang === 'ar' ? spec.valueAr : spec.valueEn}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-16 pt-12 border-t border-slate-200">
            <h2 className="text-xl font-bold text-[#0F172A] mb-6">{t('products.relatedProducts')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
