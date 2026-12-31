import { notFound } from 'next/navigation';
import { entryLanguages, getNews, shownDate } from '@/lib/content';
import { LanguageNote, PageHead } from '@/components/Cards';
import { languageLabels, languageNames, alternates, locales, t, type Lang } from '@/lib/i18n';

export function newsParams() {
  const news = getNews();
  // Static export needs at least one path; "_" renders a not-found page until news exists.
  return news.length ? news.map((n) => ({ slug: n.slug })) : [{ slug: '_' }];
}

export function newsItemMetadata(lang: Lang, slug: string) {
  const n = getNews(lang).find((x) => x.slug === slug);
  if (!n) return {};
  return { title: n.title, description: n.summary, alternates: alternates(lang, `/news/${slug}/`, entryLanguages('news', n, locales)) };
}

export default function NewsItem({ lang, slug }: { lang: Lang; slug: string }) {
  const d = t(lang);
  const n = getNews(lang).find((x) => x.slug === slug);
  if (!n) notFound();
  const textLang = (n.lang ?? 'en') as Lang;
  return (
    <>
      <PageHead eyebrow={shownDate(n, false, lang)} title={n.title} summary={n.summary} lang={textLang} />
      <section className="section">
        <div className="container">
          {textLang !== lang && <LanguageNote text={`${d.notes.onlyIn} ${languageNames(lang)[textLang] ?? textLang}.`} />}
          {n.archive && <LanguageNote text={d.notes.archive} />}
          <div className="prose" lang={textLang} dangerouslySetInnerHTML={{ __html: n.html }} />
        </div>
      </section>
    </>
  );
}
