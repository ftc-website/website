import { notFound } from 'next/navigation';
import { entryLanguages, getEvents } from '@/lib/content';
import { LanguageNote, PageHead } from '@/components/Cards';
import { languageLabels, languageNames, alternates, formatDate, locales, lp, t, type Lang } from '@/lib/i18n';

// Events with their own text get a page; the rest link out or show only in the list.
const withPage = (lang: Lang) => getEvents(lang).filter((e) => !e.link && e.html.trim());

export function eventParams() {
  const events = withPage('en');
  return events.length ? events.map((e) => ({ slug: e.slug })) : [{ slug: '_' }];
}

export function eventMetadata(lang: Lang, slug: string) {
  const e = withPage(lang).find((x) => x.slug === slug);
  return e ? { title: e.title, description: e.summary, alternates: alternates(lang, `/events/${slug}/`, entryLanguages('events', e, locales)) } : {};
}

export default function EventItem({ lang, slug }: { lang: Lang; slug: string }) {
  const d = t(lang);
  const e = withPage(lang).find((x) => x.slug === slug);
  if (!e) notFound();
  const when = e.end && e.end !== e.start ? `${formatDate(e.start, lang)} – ${formatDate(e.end, lang)}` : formatDate(e.start, lang);
  const textLang = (e.lang ?? 'en') as Lang;
  return (
    <>
      <PageHead eyebrow={d.eyebrows.event} title={e.title} summary={[when, e.place].filter(Boolean).join(' · ')} lang={textLang} />
      <section className="section">
        <div className="container">
          {textLang !== lang && <LanguageNote text={`${d.notes.onlyIn} ${languageNames(lang)[textLang] ?? textLang}.`} />}
          {e.archive && <LanguageNote text={d.notes.eventArchive} />}
          <div className="prose" lang={textLang} dangerouslySetInnerHTML={{ __html: e.html }} />
          <p style={{ marginTop: 32 }}><a href={lp(lang, '/events/')}>{d.pages.allEvents}</a></p>
        </div>
      </section>
    </>
  );
}
