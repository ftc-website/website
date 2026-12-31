import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
import { entryLanguages, getEvents, getNews, getProjects, getPublications } from '@/lib/content';
import { locales, lp, type Lang } from '@/lib/i18n';

export const dynamic = 'force-static';

// Lists every public page for search engines, in each language that has its own text.
// Regenerated on each build.
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (p: string) => `${site.url}${p}`;
  const entry = (path: string, langs: Lang[], lastModified?: string) =>
    langs.map((l) => ({
      url: url(lp(l, path)),
      ...(lastModified ? { lastModified } : {}),
      alternates: { languages: Object.fromEntries(langs.map((x) => [x, url(lp(x, path))])) },
    }));
  const fixed = [
    '/', '/about/', '/about/strategy/', '/about/members/', '/about/secretariat/', '/about/brand/',
    '/our-work/', '/publications/', '/news/', '/events/', '/contact/', '/privacy/',
  ].flatMap((p) => entry(p, locales));
  const projects = getProjects().flatMap((p) => entry(`/our-work/${p.slug}/`, locales));
  const pubs = getPublications().flatMap((p) => entry(`/publications/${p.slug}/`, entryLanguages('publications', p, locales), p.date));
  const news = getNews().flatMap((n) => entry(`/news/${n.slug}/`, entryLanguages('news', n, locales), n.date));
  const events = getEvents()
    .filter((e) => !e.link && e.html.trim())
    .flatMap((e) => entry(`/events/${e.slug}/`, entryLanguages('events', e, locales), e.date));
  return [...fixed, ...projects, ...pubs, ...news, ...events];
}
