import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_CONFIG } from '../config/site.js';
import { ROUTE_META, NOT_FOUND_META } from '../data/routeMeta.js';

function upsertMeta(attr, key, content) {
  let tag = document.querySelector(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function useDocumentMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    const meta = ROUTE_META[cleanPath] || NOT_FOUND_META;
    const canonicalUrl = `${SITE_CONFIG.siteUrl}${cleanPath}`;

    document.title = meta.title;

    document.querySelectorAll('meta[name="robots"], meta[name="googlebot"], meta[name="bingbot"]').forEach((el) => el.remove());

    if (meta.noindex) {
      upsertMeta('name', 'robots', 'noindex');
    } else {
      upsertMeta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
      upsertMeta('name', 'googlebot', 'index, follow, max-image-preview:large, max-snippet:-1');
      upsertMeta('name', 'bingbot', 'index, follow');
    }

    upsertMeta('name', 'description', meta.description);
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', canonicalUrl);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [pathname]);
}
