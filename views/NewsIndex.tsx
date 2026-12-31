import { getNews } from '@/lib/content';
import { PageHead } from '@/components/Cards';
import NewsList from '@/components/NewsList';
import { alternates, languageLabels, t, type Lang } from '@/lib/i18n';

export const newsMetadata = (lang: Lang) => ({ title: t(lang).pages.newsTitle, alternates: alternates(lang, '/news/') });

export default function NewsIndex({ lang }: { lang: Lang }) {
  const d = t(lang);
  const news = getNews(lang).map(({ html: _html, ...n }) => n);
  return (
    <>
      <PageHead eyebrow={d.eyebrows.latest} title={d.pages.newsTitle} summary={d.pages.newsSummary} />
      <section className="section">
        <div className="container">
          {news.length ? (
            <NewsList items={news} kinds={d.newsKinds} languages={languageLabels(lang)} lang={lang} />
          ) : (
            <p className="muted">{d.pages.newsEmpty}</p>
          )}
        </div>
      </section>
    </>
  );
}
