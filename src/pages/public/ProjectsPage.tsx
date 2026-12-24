import React, { useState } from 'react';
import { X, MapPin, Calendar, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../context/AppContext';
import type { ProjectItem } from '../../types';
import { SEOHead } from '../../components/common/SEOHead';
import { SmartImage } from '../../components/common/SmartImage';

export const ProjectsPage: React.FC = () => {
  const { lang, db } = useApp();
  const { t } = useTranslation();
  const [selected, setSelected] = useState<ProjectItem | null>(null);

  const projects = db.projects.filter((p) => p.published);

  return (
    <div className="bg-white py-12 lg:py-16">
      <SEOHead title={t('projects.title')} description={t('projects.subtitle')} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
            {t('projects.title')}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            {t('projects.subtitle')}
          </p>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500">
            {t('common.emptySection')}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {projects.map((project) => {
              const title = lang === 'ar' ? project.titleAr : project.titleEn;
              const type = lang === 'ar' ? project.typeAr : project.typeEn;
              const location = lang === 'ar' ? project.locationAr : project.locationEn;
              const desc = lang === 'ar' ? project.descriptionAr : project.descriptionEn;

              return (
                <article
                  key={project.id}
                  onClick={() => setSelected(project)}
                  className="group cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="aspect-[16/9] overflow-hidden bg-[#F3F4F6]">
                    <SmartImage
                      src={project.images[0]}
                      alt={title}
                      fallbackText={title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{type}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-tech font-semibold text-[#064E3B]">{project.capacityLabel}</span>
                      {project.isDemo && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#B45309] font-medium">{t('common.demoBadge')}</span>
                        </>
                      )}
                    </div>
                    <h2 className="text-xl font-bold text-[#0F172A] group-hover:text-[#064E3B] transition-colors">
                      {title}
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-600 line-clamp-2">{desc}</p>
                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" />
                        {location}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-tech">
                        <Calendar className="h-3.5 w-3.5" />
                        {project.completionDate}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Project Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 p-4"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-slate-200 animate-soft-reveal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] bg-[#F3F4F6]">
              <SmartImage
                src={selected.images[0]}
                alt={lang === 'ar' ? selected.titleAr : selected.titleEn}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={t('common.close')}
                className="absolute top-3 end-3 rounded-full bg-[#0F172A]/80 p-2 text-white hover:bg-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-[#0F172A]">
                  {lang === 'ar' ? selected.titleAr : selected.titleEn}
                </h2>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    {lang === 'ar' ? selected.locationAr : selected.locationEn}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-tech text-[#064E3B] font-semibold">
                    <Zap className="h-3.5 w-3.5" />
                    {selected.capacityLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-tech">
                    <Calendar className="h-3.5 w-3.5" />
                    {selected.completionDate}
                  </span>
                </div>
              </div>

              <p className="text-[15px] leading-relaxed text-slate-600 whitespace-pre-line">
                {lang === 'ar' ? selected.descriptionAr : selected.descriptionEn}
              </p>

              {(lang === 'ar' ? selected.equipmentAr : selected.equipmentEn).length > 0 && (
                <div className="pt-4 border-t border-slate-200">
                  <h3 className="text-sm font-bold text-[#0F172A] mb-2">{t('projects.equipment')}</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
                    {(lang === 'ar' ? selected.equipmentAr : selected.equipmentEn).map((eq, i) => (
                      <li key={i}>{eq}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selected.images.length > 1 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  {selected.images.slice(1).map((img, i) => (
                    <div key={i} className="aspect-[4/3] overflow-hidden rounded-lg bg-[#F3F4F6]">
                      <SmartImage src={img} alt="" className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
