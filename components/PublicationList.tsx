'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import type { Publication } from '@/lib/content';
import { defaultLang, formatDate, lp, t, type Lang } from '@/lib/i18n';

type Item = Omit<Publication, 'html'>;
type Props = {
  items: Item[];
  types: Record<string, string>;
  projects: { slug: string; title: string }[];
  languages: Record<string, string>;
  lang?: Lang;
};

const PAGE = 30;

// Publications with filters by type, project, year and free text.
export default function PublicationList({ items, types, projects, languages, lang = defaultLang }: Props) {
  const f = t(lang).filters;
  const params = useSearchParams();
  const [type, setType] = useState(params.get('type') ?? '');
  const [project, setProject] = useState(params.get('project') ?? '');
  const [year, setYear] = useState('');
  const [q, setQ] = useState('');
  const [language, setLanguage] = useState(params.get('lang') ?? '');
  const [limit, setLimit] = useState(PAGE);

  useEffect(() => setLimit(PAGE), [type, project, year, language, q]);
  const years = useMemo(() => Array.from(new Set(items.map((i) => i.date.slice(0, 4)))).sort().reverse(), [items]);
  // A publication counts in a language if its page or one of its PDFs is in that language.
  const has = (i: Item, l: string) => (i.lang ?? 'en') === l || (i.languages ?? []).some((x) => x.lang === l);
  const shown = items.filter(
    (i) =>
      (!type || i.type === type) &&
      (!project || i.project === project) &&
      (!year || i.date.startsWith(year)) &&
      (!language || has(i, language)) &&
      (!q || `${i.title} ${i.summary}`.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div className="stack" style={{ gap: 32 }}>
      <div className="filters" role="search">
        <label>
          {f.search}
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={f.placeholder} />
        </label>
        <label>
          {f.type}
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">{f.allTypes}</option>
            {Object.entries(types).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>
          {f.project}
          <select value={project} onChange={(e) => setProject(e.target.value)}>
            <option value="">{f.allProjects}</option>
            {projects.map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
          </select>
        </label>
        <label>
          {f.language}
          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="">{f.allLanguages}</option>
            {Object.entries(languages).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>
          {f.year}
          <select value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">{f.allYears}</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </label>
      </div>

      <p className="muted" aria-live="polite">{shown.length} {shown.length === 1 ? f.publication : f.publicationsWord}</p>

      <div className="stack" style={{ gap: 0 }}>
        {shown.slice(0, limit).map((p) => (
          <Link
            key={p.slug}
            href={lp(lang, `/publications/${p.slug}/`)}
            style={{ display: 'flex', flexWrap: 'wrap', gap: 24, padding: '22px 0', borderBottom: '1px solid var(--line)', textDecoration: 'none' }}
          >
            <span style={{ flex: '0 0 170px' }} className="stack">
              <span className="tag">{types[p.type] ?? p.type}</span>
              {lang !== defaultLang && has(p, lang) && <span className="tag tag-lang">{languages[lang]}</span>}
              <span className="muted" style={{ fontSize: 15 }}>{p.dateLabel || formatDate(p.date, lang, true)}</span>
            </span>
            <span className="stack" style={{ flex: '1 1 320px', gap: 6 }}>
              <span className="card-title" lang={p.lang ?? 'en'}>{p.title}</span>
              <span className="muted" lang={p.lang ?? 'en'}>{p.summary}</span>
            </span>
            {p.cover ? (
              <img src={p.cover} alt="" loading="lazy" className="pub-thumb" />
            ) : (
              <span className="pub-thumb pub-thumb-empty" aria-hidden="true" />
            )}
          </Link>
        ))}
      </div>
      {shown.length > limit && (
        <div>
          <button type="button" className="btn btn-outline" onClick={() => setLimit((n) => n + PAGE)}>
            {f.showMore} ({shown.length - limit} {f.left})
          </button>
        </div>
      )}
    </div>
  );
}
