import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import { SEOHead } from '../../components/common/SEOHead';
import { SmartImage } from '../../components/common/SmartImage';

export const BlogDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, db } = useApp();
  const { t } = useTranslation();
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const post = db.posts.find((p) => p.slug === slug && p.published);

  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <SEOHead title={t('notFound.title')} noIndex />
        <h1 className="text-2xl font-bold text-[#0F172A]">{t('notFound.title')}</h1>
        <Link
          to={`/${lang}/blog`}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#064E3B] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <BackIcon className="h-4 w-4" />
          <span>{t('blog.backToBlog')}</span>
        </Link>
      </div>
    );
  }

  const title = lang === 'ar' ? post.titleAr : post.titleEn;
  const excerpt = lang === 'ar' ? post.excerptAr : post.excerptEn;
  const content = lang === 'ar' ? post.contentAr : post.contentEn;
  const category = lang === 'ar' ? post.categoryAr : post.categoryEn;
  const author = lang === 'ar' ? post.authorAr : post.authorEn;

  return (
    <article className="bg-white py-12 lg:py-16">
      <SEOHead
        title={lang === 'ar' ? post.seoTitleAr || title : post.seoTitleEn || title}
        description={lang === 'ar' ? post.seoDescriptionAr || excerpt : post.seoDescriptionEn || excerpt}
        schemaJson={{
          '@type': 'Article',
          headline: title,
          description: excerpt,
          datePublished: post.publishedAt,
          author: { '@type': 'Person', name: author },
        }}
      />

      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          to={`/${lang}/blog`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064E3B] hover:text-[#10B981] mb-6"
        >
          <BackIcon className="h-4 w-4" />
          <span>{t('blog.backToBlog')}</span>
        </Link>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-tech">{post.publishedAt}</span>
            <span aria-hidden="true">·</span>
            <span>{author}</span>
            {post.isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#B45309] font-medium">{t('common.demoBadge')}</span>
              </>
            )}
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold leading-snug tracking-tight text-[#0F172A] text-balance">
            {title}
          </h1>
          <p className="text-base leading-relaxed text-slate-600">{excerpt}</p>
        </header>

        {post.coverImage && (
          <div className="my-8 aspect-[16/9] overflow-hidden rounded-xl bg-[#F3F4F6]">
            <SmartImage src={post.coverImage} alt={title} priority className="h-full w-full object-cover" />
          </div>
        )}

        <div className="prose prose-slate max-w-none text-[16px] leading-[1.85] text-slate-700 whitespace-pre-line">
          {content}
        </div>
      </div>
    </article>
  );
};
