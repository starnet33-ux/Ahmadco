import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  noIndex?: boolean;
  schemaJson?: Record<string, unknown>;
}

function upsertMeta(selector: string, attrName: string, attrValue: string, content: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  keywords,
  noIndex = false,
  schemaJson,
}) => {
  const { lang, db } = useApp();
  const location = useLocation();

  useEffect(() => {
    const defaultTitle = lang === 'ar' ? db.settings.seoTitleAr : db.settings.seoTitleEn;
    const defaultDesc = lang === 'ar' ? db.settings.seoDescriptionAr : db.settings.seoDescriptionEn;
    const defaultKw = lang === 'ar' ? db.settings.seoKeywordsAr : db.settings.seoKeywordsEn;

    const finalTitle = title ? `${title} | ${lang === 'ar' ? db.settings.companyNameAr : db.settings.companyNameEn}` : defaultTitle;
    const finalDesc = description || defaultDesc;

    document.title = finalTitle;
    upsertMeta('meta[name="description"]', 'name', 'description', finalDesc);
    upsertMeta('meta[name="keywords"]', 'name', 'keywords', keywords || defaultKw);
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', finalTitle);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', finalDesc);
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', finalTitle);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', finalDesc);
    upsertMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow'
    );

    const origin = window.location.origin;
    const canonicalUrl = `${origin}${location.pathname}`;
    upsertLink('canonical', canonicalUrl);

    if (!noIndex) {
      const stripped = location.pathname.replace(/^\/(ar|en)/, '');
      upsertLink('alternate', `${origin}/ar${stripped}`, 'ar');
      upsertLink('alternate', `${origin}/en${stripped}`, 'en');
    }

    const scriptId = 'dynamic-schema-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (schemaJson) {
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = scriptId;
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        ...schemaJson,
      });
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [title, description, keywords, noIndex, schemaJson, lang, db.settings, location.pathname]);

  return null;
};
