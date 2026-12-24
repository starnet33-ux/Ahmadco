import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { SEOHead } from '../../components/common/SEOHead';
import { SmartImage } from '../../components/common/SmartImage';

export const BlogPage: React.FC = () => {
  const { lang, db } = useApp();
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState('all');

  const publishedPosts = useMemo(
    () =>
      db.posts
        .filter((p) => p.published)
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [db.posts]
  );

  const categories = useMemo(() => {
    const set = new Set<string>();
    publishedPosts.forEach((p) => {
      set.add(lang === 'ar' ? p.categoryAr : p.categoryEn);
    });
    return Array.from(set);
  }, [publishedPosts, lang]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return publishedPosts;
    return publishedPosts.filter(
      (p) => (lang === 'ar' ? p.categoryAr : p.categoryEn) === selectedCategory
    );
  }, [publishedPosts, selectedCategory, lang]);

  return (
    <div className="bg-white py-12 lg:py-16">
      <SEOHead title={t('blog.title')} description={t('blog.subtitle')} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
            {t('blog.title')}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            {t('blog.subtitle')}
          </p>
        </div>

        {categories.length > 0 && (
          <div className="mb-8 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[#064E3B] text-white'
                  : 'bg-[#F3F4F6] text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t('blog.allCategories')}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#064E3B] text-white'
                    : 'bg-[#F3F4F6] text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500">
            {t('common.emptySection')}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((post) => {
              const title = lang === 'ar' ? post.titleAr : post.titleEn;
              const excerpt = lang === 'ar' ? post.excerptAr : post.excerptEn;
              const cat = lang === 'ar' ? post.categoryAr : post.categoryEn;

              return (
                <Link
                  key={post.id}
                  to={`/${lang}/blog/${post.slug}`}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#F3F4F6]">
                    <SmartImage
                      src={post.coverImage}
                      alt={title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                      <span>{cat}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-tech">{post.publishedAt}</span>
                      {post.isDemo && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#B45309] font-medium">{t('common.demoBadge')}</span>
                        </>
                      )}
                    </div>
                    <h2 className="text-lg font-bold text-[#0F172A] group-hover:text-[#064E3B] line-clamp-2 transition-colors">
                      {title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 line-clamp-3">
                      {excerpt}
                    </p>
                    <span className="mt-auto pt-4 text-xs font-semibold text-[#064E3B]">
                      {t('common.readMore')}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
