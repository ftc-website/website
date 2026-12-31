import Link from 'next/link';
import { site } from '@/lib/site';
import { lp, t, type Lang } from '@/lib/i18n';

export default function Footer({ lang }: { lang: Lang }) {
  const year = new Date().getFullYear();
  const f = t(lang).footer;
  const L = (p: string) => lp(lang, p);
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="stack" style={{ flex: '1 1 260px', maxWidth: 340 }}>
            <img src="/brand/ftc-logo-horizontal-negativo.svg" alt="Financial Transparency Coalition" width={170} height={60} style={{ height: 60, width: 'auto', alignSelf: 'flex-start' }} />
            <p style={{ fontSize: 15 }}>{t(lang).siteDescription}</p>
          </div>
          <div className="footer-cols">
            <div>
              <strong>{f.about}</strong>
              <Link href={L('/about/')}>{f.whoWeAre}</Link>
              <Link href={L('/about/strategy/')}>{f.strategy}</Link>
              <Link href={L('/about/members/')}>{f.members}</Link>
            </div>
            <div>
              <strong>{f.resources}</strong>
              <Link href={L('/publications/')}>{f.publications}</Link>
              <Link href={L('/news/')}>{f.news}</Link>
              <Link href={L('/events/')}>{f.events}</Link>
            </div>
            <div>
              <strong>{f.contact}</strong>
              <Link href={L('/contact/')}>{f.contactUs}</Link>
              <Link href={L('/about/brand/')}>{f.brand}</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {year} {site.name}</span>
          <Link href={L('/privacy/')}>{f.privacy}</Link>
        </div>
      </div>
    </footer>
  );
}
