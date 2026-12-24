import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { SEOHead } from '../../components/common/SEOHead';
import { ProductCard } from '../../components/common/ProductCard';

const ITEMS_PER_PAGE = 9;

export const ProductsPage: React.FC = () => {
  const { lang, db } = useApp();
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('category') || 'all');
  const [brandId, setBrandId] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minPower, setMinPower] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [page, setPage] = useState(1);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const publishedCategories = db.categories
    .filter((c) => c.published)
    .sort((a, b) => a.order - b.order);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const minP = minPrice ? Number(minPrice) : null;
    const maxP = maxPrice ? Number(maxPrice) : null;
    const minW = minPower ? Number(minPower) : null;

    const list = db.products.filter((p) => {
      if (!p.published) return false;
      if (categoryId !== 'all' && p.categoryId !== categoryId) return false;
      if (brandId !== 'all' && p.brandId !== brandId) return false;
      if (availability !== 'all' && p.availability !== availability) return false;

      if (q) {
        const hay = [p.nameAr, p.nameEn, p.model, p.sku, p.shortDescriptionAr, p.shortDescriptionEn]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const effectivePrice = p.discountPrice && p.discountPrice > 0 ? p.discountPrice : p.price;
      if (minP !== null && (!p.showPrice || effectivePrice < minP)) return false;
      if (maxP !== null && (!p.showPrice || effectivePrice > maxP)) return false;
      if (minW !== null && (p.powerWatts || 0) < minW) return false;

      return true;
    });

    if (sortBy === 'price_asc') {
      list.sort((a, b) => {
        const pa = a.showPrice ? a.discountPrice || a.price : Number.MAX_SAFE_INTEGER;
        const pb = b.showPrice ? b.discountPrice || b.price : Number.MAX_SAFE_INTEGER;
        return pa - pb;
      });
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => {
        const pa = a.showPrice ? a.discountPrice || a.price : -1;
        const pb = b.showPrice ? b.discountPrice || b.price : -1;
        return pb - pa;
      });
    } else {
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    return list;
  }, [db.products, query, categoryId, brandId, availability, minPrice, maxPrice, minPower, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const visibleProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const resetFilters = () => {
    setQuery('');
    setCategoryId('all');
    setBrandId('all');
    setAvailability('all');
    setMinPrice('');
    setMaxPrice('');
    setMinPower('');
    setSortBy('newest');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="bg-white py-12 lg:py-16">
      <SEOHead title={t('products.title')} description={t('products.subtitle')} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
            {t('products.title')}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            {t('products.subtitle')}
          </p>
        </div>

        {/* Search & Sort Bar */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 mb-8 pb-6 border-b border-slate-200">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t('products.searchPlaceholder')}
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 ps-10 pe-4 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#10B981]"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowFiltersMobile((prev) => !prev)}
              className="lg:hidden inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-[#0F172A]"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>{t('products.category')}</span>
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label={t('products.sortBy')}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A]"
            >
              <option value="newest">{t('products.sortNewest')}</option>
              <option value="price_asc">{t('products.sortPriceLow')}</option>
              <option value="price_desc">{t('products.sortPriceHigh')}</option>
            </select>

            <span className="hidden sm:inline text-sm text-slate-500 whitespace-nowrap font-tech">
              {filteredProducts.length} {t('products.resultsCount')}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Filters */}
          <aside
            className={`lg:col-span-3 space-y-6 ${
              showFiltersMobile ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="rounded-xl border border-slate-200 bg-[#F3F4F6]/40 p-5 space-y-5">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-2">
                  {t('products.category')}
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A]"
                >
                  <option value="all">{t('common.all')}</option>
                  {publishedCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === 'ar' ? c.nameAr : c.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-2">
                  {t('products.brand')}
                </label>
                <select
                  value={brandId}
                  onChange={(e) => {
                    setBrandId(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A]"
                >
                  <option value="all">{t('common.all')}</option>
                  {db.brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {lang === 'ar' ? b.nameAr : b.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-2">
                  {t('products.availability')}
                </label>
                <select
                  value={availability}
                  onChange={(e) => {
                    setAvailability(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A]"
                >
                  <option value="all">{t('common.all')}</option>
                  <option value="in_stock">{t('common.inStock')}</option>
                  <option value="on_order">{t('common.onOrder')}</option>
                  <option value="out_of_stock">{t('common.outOfStock')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-2">
                  {t('products.priceRange')} ({db.settings.defaultCurrency})
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(e.target.value);
                      setPage(1);
                    }}
                    placeholder={t('products.minPrice')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm font-tech"
                  />
                  <input
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value);
                      setPage(1);
                    }}
                    placeholder={t('products.maxPrice')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm font-tech"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-2">
                  {t('products.minPower')}
                </label>
                <input
                  type="number"
                  min="0"
                  value={minPower}
                  onChange={(e) => {
                    setMinPower(e.target.value);
                    setPage(1);
                  }}
                  placeholder="500"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-tech"
                />
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t('products.clearFilters')}</span>
              </button>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {visibleProducts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-[#F3F4F6]/40 p-12 text-center">
                <p className="text-sm text-slate-600">{t('common.noResults')}</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 rounded-lg bg-[#064E3B] px-4 py-2 text-xs font-semibold text-white"
                >
                  {t('products.clearFilters')}
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {visibleProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#0F172A] disabled:opacity-40"
                    >
                      {t('common.previous')}
                    </button>
                    <span className="text-xs text-slate-600 font-tech">
                      {t('common.page')} {currentPage} {t('common.of')} {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#0F172A] disabled:opacity-40"
                    >
                      {t('common.next')}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
