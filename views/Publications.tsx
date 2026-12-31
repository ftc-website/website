import { Suspense } from 'react';
import { getProjects, getPublications } from '@/lib/content';
import { PageHead } from '@/components/Cards';
import PublicationList from '@/components/PublicationList';
import { alternates, languageLabels, t, type Lang } from '@/lib/i18n';

export const publicationsMetadata = (lang: Lang) => ({ title: t(lang).pages.publicationsTitle, alternates: alternates(lang, '/publications/') });

export default function Publications({ lang }: { lang: Lang }) {
  const d = t(lang);
  const pubs = getPublications(lang).map(({ html: _html, ...p }) => p);
  const projects = getProjects(lang).map((p) => ({ slug: p.slug, title: p.short || p.title }));
  return (
    <>
      <PageHead eyebrow={d.eyebrows.resources} title={d.pages.publicationsTitle} summary={d.pages.publicationsSummary} />
      <section className="section">
        <div className="container">
          <Suspense>
            <PublicationList items={pubs} types={d.publicationTypes} projects={projects} languages={languageLabels(lang)} lang={lang} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
