import Header from './Header';
import Footer from './Footer';
import { defaultLang, t, type Lang } from '@/lib/i18n';

// Header, main area and footer of every page, in one language.
export default function SiteFrame({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <div lang={lang}>
      {lang !== defaultLang && (
        // The <html> element is shared by all languages; set its language for this page.
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=${JSON.stringify(lang)}` }} />
      )}
      <a href="#main" className="sr-only">{t(lang).skip}</a>
      <Header lang={lang} />
      <main id="main">{children}</main>
      <Footer lang={lang} />
    </div>
  );
}
