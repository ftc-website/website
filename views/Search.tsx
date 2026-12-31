import { Suspense } from 'react';
import { getNews, getProjects, getPublications } from '@/lib/content';
import { PageHead } from '@/components/Cards';
import SiteSearch from '@/components/SiteSearch';
import { alternates, lp, t, type Lang } from '@/lib/i18n';

export const searchMetadata = (lang: Lang) => ({ title: t(lang).pages.searchTitle, alternates: alternates(lang, '/search/') });

export default function Search({ lang }: { lang: Lang }) {
  const k = t(lang).searchPage.kinds;
  const strip = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 4000);
  const index = [
    ...getPublications(lang).map((p) => ({ href: lp(lang, `/publications/${p.slug}/`), kind: k.publication, title: p.title, text: `${p.summary} ${strip(p.html)}` })),
    ...getNews(lang).map((n) => ({ href: lp(lang, `/news/${n.slug}/`), kind: k.news, title: n.title, text: `${n.summary} ${strip(n.html)}` })),
    ...getProjects(lang).map((p) => ({ href: lp(lang, `/our-work/${p.slug}/`), kind: k.work, title: p.title, text: `${p.summary} ${strip(p.html)}` })),
  ];
  return (
    <>
      <PageHead title={t(lang).pages.searchTitle} />
      <section className="section">
        <div className="container">
          <Suspense>
            <SiteSearch index={index} lang={lang} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
