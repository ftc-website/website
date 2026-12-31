// Reads site content from Markdown files in /content.
// Each file has a header ("front matter") with its data, then the body text.
// See README.md for the fields of each content type.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';
import { defaultLang, formatDate as fmt, type Lang } from './i18n';

const root = path.join(process.cwd(), 'content');

export type PublicationType =
  | 'report' | 'briefing' | 'submission' | 'strategy' | 'statement'
  | 'factsheet' | 'newsletter' | 'infographic' | 'webinar';

export const publicationTypes: Record<PublicationType, string> = {
  report: 'Report',
  briefing: 'Briefing',
  submission: 'Submission or letter',
  strategy: 'Strategy',
  statement: 'Statement',
  factsheet: 'Factsheet',
  newsletter: 'Newsletter',
  infographic: 'Infographic',
  webinar: 'Webinar',
};

export const languageNames: Record<string, string> = { en: 'English', es: 'Español', fr: 'Français' };

export type Entry = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  summary: string;
  cover?: string;
  html: string;
  draft?: boolean;
  dateLabel?: string; // overrides the shown date (e.g. while it is unknown)
  lang?: string; // language of the shown text (default en)
  translatedFrom?: string; // set when the text comes from a translation in content/<type>/<lang>/
};

export type Publication = Entry & {
  type: PublicationType;
  project?: string; // slug of a project page under /our-work/
  pillars?: string[]; // letters of the ABC-DEFG
  languages?: { lang: string; label: string; file: string }[]; // downloadable PDFs
  authors?: string[];
  partners?: string[];
  lang?: string; // language of the publication page (default en)
  archive?: boolean; // migrated from the old website
  legacyUrl?: string;
};

export type News = Entry & {
  kind?: 'news' | 'statement' | 'blog' | 'op-ed' | 'video';
  lang?: string;
  archive?: boolean;
  legacyUrl?: string;
};

export const newsKinds: Record<string, string> = {
  news: 'News', statement: 'Press release', blog: 'Blog', 'op-ed': 'Op-ed', video: 'Video',
};
export type Event = Entry & { start: string; end?: string; place?: string; link?: string; archive?: boolean };

function parse(file: string) {
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  return { data, html: marked.parse(content, { async: false }) as string };
}

/**
 * Translation of an entry, if content/<dir>/<lang>/<slug>.md exists.
 * Its front matter only needs what changes (title, summary, dateLabel…); the body replaces the original.
 */
function translation(dir: string, slug: string, lang: Lang) {
  if (lang === defaultLang) return null;
  const file = path.join(root, dir, lang, `${slug}.md`);
  return fs.existsSync(file) ? parse(file) : null;
}

function localize<T extends Entry>(dir: string, items: T[], lang: Lang): T[] {
  if (lang === defaultLang) return items;
  return items.map((e) => {
    const tr = translation(dir, e.slug, lang);
    if (!tr) return e;
    const { date: _d, slug: _s, ...over } = tr.data as Record<string, unknown>;
    return { ...e, ...over, html: tr.html.trim() ? tr.html : e.html, lang, translatedFrom: e.lang ?? defaultLang } as T;
  });
}

/** Languages in which an entry has its own text (its original language plus any translation). */
export function entryLanguages(dir: string, e: Entry, available: Lang[]): Lang[] {
  const original = (e.translatedFrom ?? e.lang ?? defaultLang) as Lang;
  return available.filter((l) => l === original || fs.existsSync(path.join(root, dir, l, `${e.slug}.md`)));
}

function readDir<T extends Entry>(dir: string): T[] {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const raw = fs.readFileSync(path.join(full, f), 'utf8');
      const { data, content } = matter(raw);
      const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date ?? '');
      return {
        ...data,
        slug: f.replace(/\.md$/, ''),
        date,
        html: marked.parse(content, { async: false }) as string,
      } as unknown as T;
    })
    .filter((e) => !e.draft)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export const getPublications = (lang: Lang = defaultLang) => localize('publications', readDir<Publication>('publications'), lang);
export const getNews = (lang: Lang = defaultLang) => localize('news', readDir<News>('news'), lang);
export const getEvents = (lang: Lang = defaultLang) =>
  localize('events', readDir<Event>('events'), lang).map((e) => ({
    ...e,
    start: (e.start as unknown) instanceof Date ? (e.start as unknown as Date).toISOString().slice(0, 10) : String(e.start ?? e.date),
    end: (e.end as unknown) instanceof Date ? (e.end as unknown as Date).toISOString().slice(0, 10) : e.end ? String(e.end) : undefined,
  }));

export type Project = {
  slug: string;
  title: string;
  short?: string;
  summary: string;
  order: number;
  pillars?: string[];
  html: string;
};

export function getProjects(lang: Lang = defaultLang): Project[] {
  const dir = path.join(root, 'projects');
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const slug = f.replace(/\.md$/, '');
      const { data, html } = parse(path.join(dir, f));
      const tr = translation('projects', slug, lang);
      const { order: _o, ...over } = (tr?.data ?? {}) as Record<string, unknown>;
      return { ...(data as Omit<Project, 'slug' | 'html'>), ...over, slug, html: tr?.html.trim() ? tr.html : html } as Project;
    })
    .sort((a, b) => a.order - b.order);
}

/** A page from content/pages/<name>.md, or its translation in content/pages/<lang>/<name>.md. */
export function getPage(name: string, lang: Lang = defaultLang) {
  const translated = path.join(root, 'pages', lang, `${name}.md`);
  const file = lang !== defaultLang && fs.existsSync(translated) ? translated : path.join(root, 'pages', `${name}.md`);
  const { data, html } = parse(file);
  return { ...(data as { title: string; summary?: string }), html };
}

export const formatDate = (iso: string, monthOnly = false, lang: Lang = defaultLang) => fmt(iso, lang, monthOnly);

export const shownDate = (e: { date: string; dateLabel?: string }, monthOnly = false, lang: Lang = defaultLang) =>
  e.dateLabel || fmt(e.date, lang, monthOnly);
