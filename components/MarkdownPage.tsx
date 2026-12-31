import { getPage } from '@/lib/content';
import { alternates, defaultLang, t, type Dict, type Lang } from '@/lib/i18n';
import { PageHead } from './Cards';

// Renders a page whose text lives in content/pages/<name>.md
// (or its translation in content/pages/<lang>/<name>.md).
export default function MarkdownPage({ name, eyebrow, lang = defaultLang }: { name: string; eyebrow?: keyof Dict['eyebrows']; lang?: Lang }) {
  const page = getPage(name, lang);
  return (
    <>
      <PageHead eyebrow={eyebrow ? t(lang).eyebrows[eyebrow] : undefined} title={page.title} summary={page.summary} />
      <section className="section">
        <div className="container">
          <div className="prose" dangerouslySetInnerHTML={{ __html: page.html }} />
        </div>
      </section>
    </>
  );
}

export function pageMetadata(name: string, path: string, lang: Lang = defaultLang) {
  const page = getPage(name, lang);
  return { title: page.title, description: page.summary, alternates: alternates(lang, path) };
}
