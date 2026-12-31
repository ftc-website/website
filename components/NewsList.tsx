'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { News } from '@/lib/content';
import { defaultLang, formatDate, lp, t, type Lang } from '@/lib/i18n';

type Item = Omit<News, 'html'>;
const PAGE = 24;

// News with filters by kind, language, year and free text.
export default function NewsList({ items, kinds, languages, lang = defaultLang }: { items: Item[]; kinds: Record<string, string>; languages: Record<string, string>; lang?: Lang }) {
  const f = t(lang).filters;
  const inLang = t(lang).notes.inLanguage;
  const [kind, setKind] = useState('');
  const [language, setLanguage] = useState('');
  const [year, setYear] = useState('');
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => setLimit(PAGE), [kind, language, year, q]);

  const years = useMemo(() => Array.from(new Set(items.map((i) => i.date.slice(0, 4)))).sort().reverse(), [items]);
  const shown = items.filter(
    (i) =>
      (!kind || (i.kind ?? 'news') === kind) &&
      (!language || (i.lang ?? 'en') === language) &&
      (!year || i.date.startsWith(year)) &&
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
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="">{f.allTypes}</option>
            {Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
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
      <p className="muted" aria-live="polite">{shown.length} {shown.length === 1 ? f.item : f.items}</p>
      <div className="grid">
        {shown.slice(0, limit).map((n) => (
          <Link key={n.slug} href={lp(lang, `/news/${n.slug}/`)} className="card">
            <div className="card-body">
              <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className="tag">{kinds[n.kind ?? 'news'] ?? kinds.news}</span>
                {(n.lang ?? 'en') !== lang && <span className="tag tag-lang">{inLang} {languages[n.lang ?? 'en'] ?? n.lang}</span>}
              </span>
              <span className="card-title" lang={n.lang ?? 'en'}>{n.title}</span>
              <span className="muted" style={{ fontSize: 15 }}>{n.dateLabel || formatDate(n.date, lang)}</span>
              {n.summary && <p className="muted" style={{ fontSize: 16 }} lang={n.lang ?? 'en'}>{n.summary}</p>}
            </div>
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
