import Link from 'next/link';
import { getProjects, getPublications, getNews } from '@/lib/content';
import { PublicationCard, NewsCard, Symbol } from '@/components/Cards';
import NewsletterForm from '@/components/NewsletterForm';
import { alternates, lp, t, type Lang } from '@/lib/i18n';

export const homeMetadata = (lang: Lang) => ({ alternates: alternates(lang, '/') });

export default function Home({ lang }: { lang: Lang }) {
  const d = t(lang);
  const h = d.home;
  const publications = getPublications(lang).slice(0, 3);
  const news = getNews(lang).slice(0, 3);
  const projects = getProjects(lang).filter((p) => p.order >= 1 && p.order <= 3);
  const covers = ['', 'alt', 'soft'] as const;
  const L = (p: string) => lp(lang, p);

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <p className="eyebrow">{h.eyebrow}</p>
            <h1>{h.title}</h1>
            <p className="lead">{h.lead}</p>
            <div className="actions">
              <Link href={L('/about/strategy/')} className="btn btn-primary">{h.readStrategy}</Link>
              <Link href={L('/our-work/global-charter/')} className="btn btn-ghost">{h.charter}</Link>
            </div>
          </div>
          <div className="hero-art"><Symbol size={260} onDark /></div>
        </div>
      </section>

      {news.length > 0 && (
        <section className="section">
          <div className="container stack" style={{ gap: 28 }}>
            <div className="row-between">
              <h2>{h.news}</h2>
              <Link href={L('/news/')} style={{ fontWeight: 700 }}>{h.allNews}</Link>
            </div>
            <div className="grid">{news.map((n) => <NewsCard key={n.slug} n={n} lang={lang} />)}</div>
          </div>
        </section>
      )}

      <section className="section section-tint">
        <div className="container stack" style={{ gap: 28 }}>
          <div className="row-between">
            <h2>{h.publications}</h2>
            <Link href={L('/publications/')} style={{ fontWeight: 700 }}>{h.allPublications}</Link>
          </div>
          <div className="grid">
            {publications.map((p, i) => <PublicationCard key={p.slug} p={p} cover={covers[i % 3]} lang={lang} />)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container stack" style={{ gap: 28 }}>
          <div className="stack" style={{ gap: 10, maxWidth: 760 }}>
            <p className="eyebrow">{h.charterEyebrow}</p>
            <h2>{h.charterTitle}</h2>
            <p className="lead">{h.charterLead}</p>
          </div>
          <div className="pillars">
            {d.pillars.map(([l, text]) => (
              <Link key={l} href={L(`/our-work/global-charter/#${l.toLowerCase()}`)} className="pillar">
                <b>{l}</b>
                <span>{text}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tint">
        <div className="container stack" style={{ gap: 28 }}>
          <div className="stack" style={{ gap: 10 }}>
            <p className="eyebrow">{h.workEyebrow}</p>
            <h2>{h.workTitle}</h2>
          </div>
          <div className="grid">
            {projects.map((p) => (
              <Link key={p.slug} href={L(`/our-work/${p.slug}/`)} className="project">
                <strong>{p.title}</strong>
                <span className="muted">{p.summary}</span>
                <span className="more">{h.learnMore}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="newsletter">
        <div className="container newsletter-inner">
          <div className="stack" style={{ flex: '1 1 360px', gap: 8 }}>
            <h2 style={{ color: '#fff' }}>{h.newsletterTitle}</h2>
            <p style={{ color: '#EEF5F8' }}>{h.newsletterLead}</p>
          </div>
          <NewsletterForm lang={lang} />
        </div>
      </section>
    </>
  );
}
