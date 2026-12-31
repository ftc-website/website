import { getEvents } from '@/lib/content';
import { PageHead } from '@/components/Cards';
import { alternates, formatDate, lp, t, type Lang } from '@/lib/i18n';

export const eventsMetadata = (lang: Lang) => ({ title: t(lang).pages.eventsTitle, alternates: alternates(lang, '/events/') });

export default function Events({ lang }: { lang: Lang }) {
  const d = t(lang);
  const today = new Date().toISOString().slice(0, 10);
  const events = getEvents(lang);
  const upcoming = events.filter((e) => (e.end || e.start) >= today).reverse();
  const past = events.filter((e) => (e.end || e.start) < today);
  const List = ({ items }: { items: typeof events }) => (
    <div className="stack" style={{ gap: 0 }}>
      {items.map((e) => (
        <article key={e.slug} style={{ display: 'flex', flexWrap: 'wrap', gap: 24, padding: '20px 0', borderBottom: '1px solid var(--line)' }}>
          <p style={{ flex: '0 0 180px', fontWeight: 700 }}>{formatDate(e.start, lang)}</p>
          <div className="stack" style={{ flex: '1 1 320px', gap: 6 }} lang={e.lang ?? 'en'}>
            <h3>{e.link ? <a href={e.link}>{e.title}</a> : e.html.trim() ? <a href={lp(lang, `/events/${e.slug}/`)}>{e.title}</a> : e.title}</h3>
            {e.place && <p className="muted">{e.place}</p>}
            {e.summary && <p>{e.summary}</p>}
          </div>
        </article>
      ))}
    </div>
  );
  return (
    <>
      <PageHead eyebrow={d.eyebrows.latest} title={d.pages.eventsTitle} summary={d.pages.eventsSummary} />
      <section className="section">
        <div className="container stack" style={{ gap: 40 }}>
          <div className="stack">
            <h2>{d.pages.upcoming}</h2>
            {upcoming.length ? <List items={upcoming} /> : <p className="muted">{d.pages.noUpcoming}</p>}
          </div>
          {past.length > 0 && (
            <div className="stack">
              <h2>{d.pages.past}</h2>
              <List items={past} />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
