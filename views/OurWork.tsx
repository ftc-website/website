import Link from 'next/link';
import { getProjects } from '@/lib/content';
import { PageHead } from '@/components/Cards';
import { alternates, lp, t, type Lang } from '@/lib/i18n';

export const ourWorkMetadata = (lang: Lang) => ({ title: t(lang).eyebrows.work, alternates: alternates(lang, '/our-work/') });

export default function OurWork({ lang }: { lang: Lang }) {
  const d = t(lang);
  const projects = getProjects(lang);
  return (
    <>
      <PageHead eyebrow={d.eyebrows.work} title={d.pages.ourWorkTitle} summary={d.pages.ourWorkSummary} />
      <section className="section">
        <div className="container grid">
          {projects.map((p) => (
            <Link key={p.slug} href={lp(lang, `/our-work/${p.slug}/`)} className="project">
              <strong>{p.title}</strong>
              <span className="muted">{p.summary}</span>
              <span className="more">{d.home.learnMore}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
