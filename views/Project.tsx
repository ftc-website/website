import { notFound } from 'next/navigation';
import { getProjects, getPublications } from '@/lib/content';
import { PageHead, PublicationCard } from '@/components/Cards';
import { alternates, t, type Lang } from '@/lib/i18n';

export const projectParams = () => getProjects().map((p) => ({ slug: p.slug }));

export function projectMetadata(lang: Lang, slug: string) {
  const p = getProjects(lang).find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.summary, alternates: alternates(lang, `/our-work/${slug}/`) } : {};
}

// Gives each "## X · Title" heading an anchor (#x) so the home page can link to each pillar.
const withAnchors = (html: string) =>
  html.replace(/<h2>([A-G]) · /g, (_m, l: string) => `<h2 id="${l.toLowerCase()}">${l} · `);

export default function Project({ lang, slug }: { lang: Lang; slug: string }) {
  const d = t(lang);
  const project = getProjects(lang).find((p) => p.slug === slug);
  if (!project) notFound();
  const related = getPublications(lang).filter((p) => p.project === slug);
  return (
    <>
      <PageHead eyebrow={d.eyebrows.work} title={project.title} summary={project.summary} />
      <section className="section">
        <div className="container">
          <div className="prose" dangerouslySetInnerHTML={{ __html: withAnchors(project.html) }} />
        </div>
      </section>
      {related.length > 0 && (
        <section className="section section-tint">
          <div className="container stack" style={{ gap: 28 }}>
            <h2>{d.footer.publications}</h2>
            <div className="grid">{related.map((p) => <PublicationCard key={p.slug} p={p} lang={lang} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
