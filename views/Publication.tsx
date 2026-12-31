import Link from 'next/link';
import { notFound } from 'next/navigation';
import { entryLanguages, getProjects, getPublications, shownDate } from '@/lib/content';
import { LanguageNote, PageHead } from '@/components/Cards';
import { languageLabels, languageNames, alternates, locales, lp, t, type Lang } from '@/lib/i18n';

export const publicationParams = () => getPublications().map((p) => ({ slug: p.slug }));

export function publicationMetadata(lang: Lang, slug: string) {
  const p = getPublications(lang).find((x) => x.slug === slug);
  if (!p) return {};
  return { title: p.title, description: p.summary, alternates: alternates(lang, `/publications/${slug}/`, entryLanguages('publications', p, locales)) };
}

export default function Publication({ lang, slug }: { lang: Lang; slug: string }) {
  const d = t(lang);
  const p = getPublications(lang).find((x) => x.slug === slug);
  if (!p) notFound();
  const project = p.project ? getProjects(lang).find((x) => x.slug === p.project) : undefined;
  const textLang = (p.lang ?? 'en') as Lang;
  return (
    <>
      <PageHead eyebrow={d.publicationTypes[p.type] ?? p.type} title={p.title} summary={p.summary} lang={textLang} />
      <section className="section">
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: 48 }}>
          <div style={{ flex: '2 1 480px' }} className="stack">
            {textLang !== lang && <LanguageNote text={`${d.notes.onlyIn} ${languageNames(lang)[textLang] ?? textLang}.`} />}
            {p.archive && <LanguageNote text={d.notes.archive} />}
            <div className="prose" lang={textLang} dangerouslySetInnerHTML={{ __html: p.html }} />
          </div>
          <aside style={{ flex: '1 1 260px' }} className="stack">
            {p.cover && (
              <img src={p.cover} alt={`${d.publication.coverOf} ${p.title}`} style={{ width: '100%', maxWidth: 260, height: 'auto', border: '1px solid var(--line)' }} />
            )}
            {(p.languages ?? []).length > 0 && (
              <div className="stack" style={{ gap: 10, padding: 20, background: 'var(--mist)', borderRadius: 10 }}>
                <strong>{d.publication.download}</strong>
                {(p.languages ?? []).map((l) => (
                  <a key={l.lang} href={l.file} hrefLang={l.lang} className="btn btn-outline" {...(l.file.startsWith('/') ? { download: true } : { target: '_blank', rel: 'noopener' })}>
                    {l.file.toLowerCase().endsWith('.pdf') ? 'PDF · ' : ''}{languageLabels(lang)[l.lang as Lang] ?? l.label}
                  </a>
                ))}
              </div>
            )}
            <dl className="stack" style={{ gap: 6, margin: 0 }}>
              <dt className="muted" style={{ fontSize: 14 }}>{d.publication.published}</dt>
              <dd style={{ margin: 0 }}>{shownDate(p, true, lang)}</dd>
              {project && (
                <>
                  <dt className="muted" style={{ fontSize: 14, marginTop: 8 }}>{d.publication.project}</dt>
                  <dd style={{ margin: 0 }}><Link href={lp(lang, `/our-work/${project.slug}/`)}>{project.title}</Link></dd>
                </>
              )}
              {p.pillars && (
                <>
                  <dt className="muted" style={{ fontSize: 14, marginTop: 8 }}>{d.publication.charter}</dt>
                  <dd style={{ margin: 0 }}>
                    {p.pillars.map((l, i) => (
                      <span key={l}>{i > 0 && ' · '}<Link href={lp(lang, `/our-work/global-charter/#${l.toLowerCase()}`)}>{l}</Link></span>
                    ))}
                  </dd>
                </>
              )}
            </dl>
          </aside>
        </div>
      </section>
    </>
  );
}
