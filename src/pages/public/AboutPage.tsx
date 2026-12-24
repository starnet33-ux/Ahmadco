import React from 'react';
import { useTranslation } from 'react-i18next';
import { Award, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MEDIA_ASSETS } from '../../data/seedData';
import { SEOHead } from '../../components/common/SEOHead';
import { SmartImage } from '../../components/common/SmartImage';

export const AboutPage: React.FC = () => {
  const { lang, db } = useApp();
  const { t } = useTranslation();

  const summary = lang === 'ar' ? db.about.summaryAr : db.about.summaryEn;
  const vision = lang === 'ar' ? db.about.visionAr : db.about.visionEn;
  const mission = lang === 'ar' ? db.about.missionAr : db.about.missionEn;
  const goals = lang === 'ar' ? db.about.goalsAr : db.about.goalsEn;
  const values = lang === 'ar' ? db.about.valuesAr : db.about.valuesEn;
  const strengths = lang === 'ar' ? db.about.strengthsAr : db.about.strengthsEn;

  return (
    <div className="bg-white py-12 lg:py-16">
      <SEOHead title={t('about.title')} description={summary} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16 lg:space-y-20">
        {/* Intro Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-[#064E3B] mb-2">
              {lang === 'ar' ? db.settings.companyNameAr : db.settings.companyNameEn}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] text-balance">
              {t('about.title')}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">{summary}</p>
          </div>
          <div className="lg:col-span-6 overflow-hidden rounded-xl bg-[#F3F4F6] min-h-[260px]">
            <SmartImage
              src={MEDIA_ASSETS.heroSolarPlant}
              alt={t('about.title')}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Vision & Mission */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-xl border border-slate-200 bg-[#F3F4F6]/45 p-8">
            <h2 className="text-xl font-bold text-[#064E3B]">{t('about.vision')}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-700">{vision}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#F3F4F6]/45 p-8">
            <h2 className="text-xl font-bold text-[#064E3B]">{t('about.mission')}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-700">{mission}</p>
          </div>
        </div>

        {/* Goals & Values */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-2xl font-bold text-[#0F172A]">{t('about.goals')}</h2>
            <ul className="space-y-3">
              {goals.map((goal, idx) => (
                <li key={idx} className="flex items-start gap-3 text-[15px] text-slate-700">
                  <Check className="h-4 w-4 text-[#10B981] shrink-0 mt-1" />
                  <span>{goal}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-2xl font-bold text-[#0F172A]">{t('about.values')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {values.map((val, idx) => (
                <div key={idx} className="border-t border-slate-200 pt-4">
                  <h3 className="text-base font-bold text-[#0F172A]">{val.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{val.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Strengths */}
        <section className="rounded-2xl bg-[#064E3B] p-8 sm:p-12 text-white">
          <h2 className="text-2xl font-bold mb-8">{t('about.strengths')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {strengths.map((item, idx) => (
              <div key={idx} className="border-t border-white/20 pt-4">
                <span className="font-tech text-xs text-[#F59E0B]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 text-base font-bold">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-emerald-50/85">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Team */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-[#0F172A]">{t('about.team')}</h2>
          {db.about.team.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
              {t('about.teamPending')}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {db.about.team.map((member) => (
                <div key={member.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                  {member.image && (
                    <div className="aspect-[4/3] bg-[#F3F4F6]">
                      <SmartImage
                        src={member.image}
                        alt={lang === 'ar' ? member.nameAr : member.nameEn}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-5">
                    <h3 className="text-base font-bold text-[#0F172A]">
                      {lang === 'ar' ? member.nameAr : member.nameEn}
                    </h3>
                    <p className="text-xs font-medium text-[#064E3B] mt-0.5">
                      {lang === 'ar' ? member.roleAr : member.roleEn}
                    </p>
                    <p className="mt-2 text-sm text-slate-600">
                      {lang === 'ar' ? member.bioAr : member.bioEn}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Certifications */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-[#0F172A]">{t('about.certifications')}</h2>
          {db.about.certifications.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
              {t('about.certsPending')}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {db.about.certifications.map((cert) => (
                <div key={cert.id} className="rounded-xl border border-slate-200 p-5 flex items-start gap-3">
                  <Award className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      {lang === 'ar' ? cert.titleAr : cert.titleEn}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {lang === 'ar' ? cert.issuerAr : cert.issuerEn} ·{' '}
                      <span className="font-tech">{cert.year}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
