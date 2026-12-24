import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Compass,
  Wrench,
  Home as HomeIcon,
  Building2,
  Droplets,
  BatteryCharging,
  ShieldCheck,
  LineChart,
  Sun,
  MapPin,
  Phone,
  Mail,
  Clock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MEDIA_ASSETS } from '../../data/seedData';
import { SEOHead } from '../../components/common/SEOHead';
import { SectionHeader } from '../../components/common/SectionHeader';
import { ProductCard } from '../../components/common/ProductCard';
import { SmartImage } from '../../components/common/SmartImage';

const SERVICE_ICONS: Record<string, React.FC<{ className?: string }>> = {
  Compass,
  Wrench,
  Home: HomeIcon,
  Building2,
  Droplets,
  BatteryCharging,
  ShieldCheck,
  LineChart,
};

export const HomePage: React.FC = () => {
  const { lang, db, hasDemoData } = useApp();
  const { t } = useTranslation();
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const heroBanner = db.banners.find((b) => b.placement === 'hero' && b.active);
  const heroTitle = heroBanner
    ? lang === 'ar'
      ? heroBanner.titleAr
      : heroBanner.titleEn
    : t('hero.title');
  const heroSubtitle = heroBanner
    ? lang === 'ar'
      ? heroBanner.subtitleAr
      : heroBanner.subtitleEn
    : t('hero.subtitle');
  const heroImage = heroBanner?.image || MEDIA_ASSETS.heroSolarPlant;

  const publishedCategories = db.categories
    .filter((c) => c.published)
    .sort((a, b) => a.order - b.order);

  const publishedProducts = db.products.filter((p) => p.published);
  const featuredProducts = publishedProducts.filter((p) => p.featured).slice(0, 6);
  const latestProducts = [...publishedProducts]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);

  const publishedServices = db.services
    .filter((s) => s.published)
    .sort((a, b) => a.order - b.order)
    .slice(0, 6);

  const publishedProjects = db.projects.filter((p) => p.published).slice(0, 2);
  const publishedPosts = db.posts.filter((p) => p.published).slice(0, 3);
  const publishedTestimonials = db.testimonials.filter((item) => item.published);
  const brands = [...db.brands].sort((a, b) => a.order - b.order);

  const strengths = lang === 'ar' ? db.about.strengthsAr : db.about.strengthsEn;
  const aboutSummary = lang === 'ar' ? db.about.summaryAr : db.about.summaryEn;
  const address = lang === 'ar' ? db.settings.addressAr : db.settings.addressEn;
  const hours = lang === 'ar' ? db.settings.workingHoursAr : db.settings.workingHoursEn;

  return (
    <div className="bg-white">
      <SEOHead
        schemaJson={{
          '@type': 'Organization',
          name: db.settings.companyNameAr,
          alternateName: db.settings.companyNameEn,
          description: lang === 'ar' ? db.settings.seoDescriptionAr : db.settings.seoDescriptionEn,
        }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#0F172A]">
        <div className="absolute inset-0">
          <SmartImage
            src={heroImage}
            alt={heroTitle}
            priority
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#064E3B]/72 to-[#0F172A]/45"
            aria-hidden="true"
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40">
          <div className="max-w-3xl animate-soft-reveal">
            <p className="text-sm font-semibold text-[#F59E0B] mb-4">
              {lang === 'ar' ? db.settings.taglineAr : db.settings.taglineEn}
            </p>
            <h1 className="text-[clamp(2rem,4.4vw,3.6rem)] font-extrabold leading-[1.18] tracking-tight text-white text-balance">
              {heroTitle}
            </h1>
            <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-slate-100/95">
              {heroSubtitle}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to={`/${lang}/products`}
                className="inline-flex items-center gap-2 rounded-lg bg-[#10B981] px-6 py-3.5 text-sm font-bold text-[#0F172A] hover:bg-[#0EA572] transition-colors whitespace-nowrap"
              >
                <span>{t('hero.browseProducts')}</span>
                <ArrowIcon className="h-4 w-4" />
              </Link>
              <Link
                to={`/${lang}/contact?tab=quote`}
                className="inline-flex items-center gap-2 rounded-lg border border-white/35 bg-white/10 backdrop-blur-sm px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                <span>{t('hero.requestQuote')}</span>
              </Link>
              <Link
                to={`/${lang}/calculator`}
                className="inline-flex items-center gap-2 px-3 py-3 text-sm font-semibold text-[#F59E0B] hover:text-amber-300 transition-colors whitespace-nowrap"
              >
                <Calculator className="h-4 w-4" />
                <span>{t('hero.calculatorCta')}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Honest Demo Notice Bar (only when demo records are active) */}
      {hasDemoData && (
        <div className="border-b border-amber-200/70 bg-amber-50/80">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 py-2.5 text-xs text-amber-900">
            <span>{t('home.demoBanner')}</span>
            <Link
              to="/admin"
              className="font-semibold underline underline-offset-4 hover:text-[#064E3B] whitespace-nowrap"
            >
              {t('home.manageContent')}
            </Link>
          </div>
        </div>
      )}

      {/* About Snippet */}
      <section className="py-16 lg:py-24 border-b border-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-semibold text-[#064E3B] mb-2">{t('home.aboutKicker')}</p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] text-balance">
                {t('home.aboutTitle')}
              </h2>
              <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-slate-600">
                {aboutSummary}
              </p>
              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-slate-200/80">
                {strengths.slice(0, 2).map((item, idx) => (
                  <div key={idx}>
                    <h3 className="text-sm font-bold text-[#0F172A]">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.description}</p>
                  </div>
                ))}
              </div>
              <div className="mt-7">
                <Link
                  to={`/${lang}/about`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#064E3B] hover:text-[#10B981] transition-colors"
                >
                  <span>{t('home.aboutAction')}</span>
                  <ArrowIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 overflow-hidden rounded-xl bg-[#F3F4F6] min-h-[280px]">
              <SmartImage
                src={MEDIA_ASSETS.commercialProject}
                alt={lang === 'ar' ? 'مشروع طاقة شمسية تجاري' : 'Commercial Solar Rooftop Project'}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Product Categories */}
      {publishedCategories.length > 0 && (
        <section className="py-16 lg:py-24 bg-[#F3F4F6]/60">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader
              kicker={t('home.categoriesKicker')}
              title={t('home.categoriesTitle')}
              actionLabel={t('home.categoriesAction')}
              actionTo={`/${lang}/products`}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {publishedCategories.map((cat, idx) => {
                const name = lang === 'ar' ? cat.nameAr : cat.nameEn;
                const desc = lang === 'ar' ? cat.descriptionAr : cat.descriptionEn;
                return (
                  <Link
                    key={cat.id}
                    to={`/${lang}/products?category=${cat.id}`}
                    className="group flex items-start gap-4 rounded-xl bg-white border border-slate-200/80 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10B981]/60 hover:shadow-sm"
                  >
                    <span className="font-tech text-xs font-semibold text-[#064E3B] mt-1 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[15px] font-bold text-[#0F172A] group-hover:text-[#064E3B] transition-colors">
                        {name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 line-clamp-2">{desc}</p>
                    </div>
                    <ArrowIcon className="h-4 w-4 text-slate-400 group-hover:text-[#10B981] shrink-0 mt-1 transition-colors" />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader
              kicker={t('home.featuredKicker')}
              title={t('home.featuredTitle')}
              actionLabel={t('home.categoriesAction')}
              actionTo={`/${lang}/products`}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Products */}
      {latestProducts.length > 0 && (
        <section className="py-16 lg:py-20 bg-[#F3F4F6]/50 border-y border-slate-100">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader
              kicker={t('home.latestKicker')}
              title={t('home.latestTitle')}
              actionLabel={t('home.categoriesAction')}
              actionTo={`/${lang}/products`}
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Services */}
      {publishedServices.length > 0 && (
        <section className="py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader
              kicker={t('home.servicesKicker')}
              title={t('home.servicesTitle')}
              actionLabel={t('home.servicesAction')}
              actionTo={`/${lang}/services`}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
              {publishedServices.map((service, idx) => {
                const Icon = SERVICE_ICONS[service.iconName] || Sun;
                return (
                  <div key={service.id} className="border-t border-slate-200 pt-6">
                    <div className="flex items-center justify-between mb-4">
                      <Icon className="h-5 w-5 text-[#064E3B]" />
                      <span className="font-tech text-xs text-slate-400">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="text-[17px] font-bold text-[#0F172A]">
                      {lang === 'ar' ? service.titleAr : service.titleEn}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {lang === 'ar' ? service.descriptionAr : service.descriptionEn}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="py-16 lg:py-24 bg-[#064E3B] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-semibold text-[#F59E0B] mb-2">{t('home.whyKicker')}</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
              {t('home.whyTitle')}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {strengths.map((item, idx) => (
              <div key={idx} className="border-t border-white/20 pt-5">
                <span className="font-tech text-xs text-[#10B981]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2.5 text-base font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-emerald-50/85">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Projects */}
      {publishedProjects.length > 0 && (
        <section className="py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader
              kicker={t('home.projectsKicker')}
              title={t('home.projectsTitle')}
              actionLabel={t('home.projectsAction')}
              actionTo={`/${lang}/projects`}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {publishedProjects.map((project) => {
                const title = lang === 'ar' ? project.titleAr : project.titleEn;
                const location = lang === 'ar' ? project.locationAr : project.locationEn;
                const type = lang === 'ar' ? project.typeAr : project.typeEn;
                return (
                  <Link
                    key={project.id}
                    to={`/${lang}/projects`}
                    className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:shadow-md"
                  >
                    <div className="aspect-[16/9] overflow-hidden bg-[#F3F4F6]">
                      <SmartImage
                        src={project.images[0]}
                        alt={title}
                        fallbackText={title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                        <span>{type}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-tech text-[#064E3B] font-semibold">
                          {project.capacityLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{location}</span>
                      </div>
                      <h3 className="text-lg font-bold text-[#0F172A] group-hover:text-[#064E3B] transition-colors">
                        {title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 line-clamp-2">
                        {lang === 'ar' ? project.descriptionAr : project.descriptionEn}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Brands */}
      {brands.length > 0 && (
        <section className="py-12 border-y border-slate-100 bg-[#F3F4F6]/50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-center text-xs font-semibold text-slate-500 mb-6">
              {t('home.brandsTitle')}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
              {brands.map((brand) => (
                <div
                  key={brand.id}
                  className="flex items-center gap-2.5 text-sm font-semibold text-slate-700"
                >
                  {brand.logo && (
                    <SmartImage
                      src={brand.logo}
                      alt={lang === 'ar' ? brand.nameAr : brand.nameEn}
                      className="h-7 w-7 object-contain"
                    />
                  )}
                  <span>{lang === 'ar' ? brand.nameAr : brand.nameEn}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials (only shown when real testimonials are added in Admin) */}
      {publishedTestimonials.length > 0 && (
        <section className="py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader
              kicker={t('home.testimonialsKicker')}
              title={t('home.testimonialsTitle')}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publishedTestimonials.map((item) => (
                <figure
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between"
                >
                  <blockquote className="text-sm leading-relaxed text-slate-700">
                    “{lang === 'ar' ? item.quoteAr : item.quoteEn}”
                  </blockquote>
                  <figcaption className="mt-5 pt-4 border-t border-slate-100">
                    <div className="text-sm font-bold text-[#0F172A]">
                      {lang === 'ar' ? item.clientNameAr : item.clientNameEn}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {lang === 'ar' ? item.roleAr : item.roleEn}
                      {(lang === 'ar' ? item.organizationAr : item.organizationEn) && (
                        <>
                          {' · '}
                          {lang === 'ar' ? item.organizationAr : item.organizationEn}
                        </>
                      )}
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Articles */}
      {publishedPosts.length > 0 && (
        <section className="py-16 lg:py-24 bg-[#F3F4F6]/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader
              kicker={t('home.blogKicker')}
              title={t('home.blogTitle')}
              actionLabel={t('home.blogAction')}
              actionTo={`/${lang}/blog`}
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {publishedPosts.map((post) => (
                <Link
                  key={post.id}
                  to={`/${lang}/blog/${post.slug}`}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#F3F4F6]">
                    <SmartImage
                      src={post.coverImage}
                      alt={lang === 'ar' ? post.titleAr : post.titleEn}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="text-xs text-slate-500 mb-2">
                      {lang === 'ar' ? post.categoryAr : post.categoryEn} · {post.publishedAt}
                    </div>
                    <h3 className="text-[16px] font-bold text-[#0F172A] group-hover:text-[#064E3B] line-clamp-2 transition-colors">
                      {lang === 'ar' ? post.titleAr : post.titleEn}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 line-clamp-2">
                      {lang === 'ar' ? post.excerptAr : post.excerptEn}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA & Contact Summary */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#0F172A] px-6 py-12 sm:px-12 lg:px-16 text-white flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                {t('home.ctaTitle')}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
                {t('home.ctaSubtitle')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to={`/${lang}/contact?tab=quote`}
                className="rounded-lg bg-[#F59E0B] px-6 py-3 text-sm font-bold text-[#0F172A] hover:bg-amber-400 transition-colors whitespace-nowrap"
              >
                {t('home.ctaButton')}
              </Link>
              <Link
                to={`/${lang}/calculator`}
                className="rounded-lg border border-slate-600 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                {t('home.calcButton')}
              </Link>
            </div>
          </div>

          {(db.settings.phone || db.settings.email || address || hours) && (
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-slate-200 text-sm">
              {db.settings.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-[#064E3B] mt-1 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">{t('contact.phone')}</div>
                    <div dir="ltr" className="font-tech font-semibold text-[#0F172A]">
                      {db.settings.phone}
                    </div>
                  </div>
                </div>
              )}
              {db.settings.email && (
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[#064E3B] mt-1 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">{t('contact.email')}</div>
                    <div dir="ltr" className="font-medium text-[#0F172A]">
                      {db.settings.email}
                    </div>
                  </div>
                </div>
              )}
              {address && (
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#064E3B] mt-1 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">{t('contact.address')}</div>
                    <div className="font-medium text-[#0F172A]">{address}</div>
                  </div>
                </div>
              )}
              {hours && (
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-[#064E3B] mt-1 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-500">{t('contact.workingHours')}</div>
                    <div className="font-medium text-[#0F172A]">{hours}</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
