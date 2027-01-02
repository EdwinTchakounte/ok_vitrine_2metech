import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import seo from '../../lib/seo.json';

const PAGES: Record<string, { title: string; description: string }> = seo.pages;
const ALIASES: Record<string, string> = seo.aliases;

const setMeta = (selector: string, value: string) =>
  document.head.querySelector(selector)?.setAttribute('content', value);

/** Titre, description et adresse officielle de la page courante (mêmes textes que les pages générées au build). */
export const Seo: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const clean = pathname.replace(/\/+$/, '') || '/';
    const path = ALIASES[clean] ?? clean;
    const known = path in PAGES;
    const page = PAGES[path] ?? PAGES['/'];
    const url = seo.site + (known ? path : '/');
    document.title = page.title;
    setMeta('meta[name="description"]', page.description);
    setMeta('meta[name="robots"]', known ? 'index, follow' : 'noindex, follow');
    for (const p of ['og', 'twitter']) {
      const attr = p === 'og' ? 'property' : 'name';
      setMeta(`meta[${attr}="${p}:title"]`, page.title);
      setMeta(`meta[${attr}="${p}:description"]`, page.description);
    }
    setMeta('meta[property="og:url"]', url);
    document.head.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
  }, [pathname]);
  return null;
};

export default Seo;
