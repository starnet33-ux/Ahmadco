import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import type { Product } from '../../types';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { lang, db } = useApp();
  const { t } = useTranslation();

  const name = lang === 'ar' ? product.nameAr : product.nameEn;
  const shortDesc = lang === 'ar' ? product.shortDescriptionAr : product.shortDescriptionEn;
  const category = db.categories.find((c) => c.id === product.categoryId);
  const categoryLabel = category ? (lang === 'ar' ? category.nameAr : category.nameEn) : '';

  const availabilityText =
    product.availability === 'in_stock'
      ? t('common.inStock')
      : product.availability === 'on_order'
      ? t('common.onOrder')
      : t('common.outOfStock');

  const availabilityColor =
    product.availability === 'in_stock'
      ? 'text-[#064E3B]'
      : product.availability === 'on_order'
      ? 'text-[#B45309]'
      : 'text-slate-500';

  const hasDiscount =
    product.showPrice &&
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  return (
    <Link
      to={`/${lang}/products/${product.slug}`}
      className="group flex flex-col bg-white border border-slate-200/80 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10B981]/50 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3F4F6]">
        <SmartImage
          src={product.images[0]}
          alt={name}
          fallbackText={name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mb-2">
          {categoryLabel && <span className="truncate max-w-[160px]">{categoryLabel}</span>}
          {product.powerWatts ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-tech text-slate-600">{product.powerWatts}W</span>
            </>
          ) : null}
          {product.isDemo && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#B45309] font-medium">{t('common.demoBadge')}</span>
            </>
          )}
        </div>

        <h3 className="text-[16px] font-semibold leading-snug text-[#0F172A] line-clamp-2 group-hover:text-[#064E3B] transition-colors">
          {name}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-2">
          {shortDesc}
        </p>

        <div className="mt-auto pt-4 flex items-end justify-between gap-3 border-t border-slate-100 mt-4">
          <div className="min-w-0">
            {product.showPrice && product.price > 0 ? (
              <div className="flex items-baseline gap-2">
                <span className="text-[17px] font-bold text-[#0F172A] font-tech">
                  {hasDiscount ? product.discountPrice!.toLocaleString() : product.price.toLocaleString()}{' '}
                  <span className="text-xs font-medium text-slate-500">{product.currency}</span>
                </span>
                {hasDiscount && (
                  <span className="text-xs text-slate-400 line-through font-tech">
                    {product.price.toLocaleString()}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-sm font-medium text-[#064E3B]">
                {t('common.contactForPrice')}
              </span>
            )}
          </div>
          <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${availabilityColor}`}>
            {availabilityText}
          </span>
        </div>
      </div>
    </Link>
  );
};
