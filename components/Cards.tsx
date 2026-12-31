import Link from 'next/link';
import { shownDate, type Publication, type News } from '@/lib/content';
import { defaultLang, lp, t, type Lang } from '@/lib/i18n';

export function PublicationCard({ p, cover = '', lang = defaultLang }: { p: Publication; cover?: '' | 'alt' | 'soft'; lang?: Lang }) {
  const d = t(lang);
  return (
    <Link href={lp(lang, `/publications/${p.slug}/`)} className="card">
      {p.cover ? (
        <img src={p.cover} alt="" className="card-cover" style={{ objectPosition: 'top' }} />
      ) : (
        <div className={`card-cover ${cover}`} aria-hidden="true" />
      )}
      <div className="card-body">
        <span className="tag">{d.publicationTypes[p.type] ?? p.type}</span>
        <span className="card-title" lang={p.lang ?? 'en'}>{p.title}</span>
        <span className="muted" style={{ fontSize: 15 }}>{shownDate(p, true, lang)}</span>
      </div>
    </Link>
  );
}

export function NewsCard({ n, lang = defaultLang }: { n: News; lang?: Lang }) {
  const d = t(lang);
  return (
    <Link href={lp(lang, `/news/${n.slug}/`)} className="card">
      <div className="card-body">
        <span className="tag">{d.newsKinds[n.kind ?? 'news'] ?? d.newsKinds.news}</span>
        <span className="card-title" lang={n.lang ?? 'en'}>{n.title}</span>
        <span className="muted" style={{ fontSize: 15 }}>{shownDate(n, false, lang)}</span>
        {n.summary && <p className="muted" style={{ fontSize: 16 }} lang={n.lang ?? 'en'}>{n.summary}</p>}
      </div>
    </Link>
  );
}

export function PageHead({ eyebrow, title, summary, lang }: { eyebrow?: string; title: string; summary?: string; lang?: string }) {
  return (
    <section className="page-head">
      <div className="container stack">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 lang={lang}>{title}</h1>
        {summary && <p className="lead" lang={lang}>{summary}</p>}
      </div>
    </section>
  );
}

/** A short note when a page is shown in another language than the site's. */
export function LanguageNote({ text }: { text: string }) {
  return (
    <p className="muted" style={{ fontSize: 15, padding: '10px 14px', background: 'var(--mist)', borderRadius: 6, maxWidth: 760, marginBottom: 24 }}>
      {text}
    </p>
  );
}

export function Symbol({ size = 280, onDark = false }: { size?: number; onDark?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 88 88" aria-hidden="true">
      <path fill={onDark ? '#FFFFFF' : '#263866'} fillOpacity={onDark ? 0.1 : 1} fillRule="evenodd" d="M0,0h58v58h-58z M30,30v28h28v-28z" />
      <path fill="#3D86AE" fillRule="evenodd" d="M30,30h58v58h-58z M30,30v28h28v-28z" />
    </svg>
  );
}
