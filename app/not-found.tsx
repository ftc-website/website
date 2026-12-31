import Link from 'next/link';
import { PageHead } from '@/components/Cards';
import SiteFrame from '@/components/SiteFrame';
import { t } from '@/lib/i18n';

// One "page not found" for the whole site, with a line in Spanish.
export default function NotFound() {
  const d = t('en').notFound;
  const es = t('es').notFound;
  return (
    <SiteFrame lang="en">
      <PageHead title={d.title} summary={d.summary} />
      <section className="section">
        <div className="container stack" style={{ gap: 28 }}>
          <div className="actions">
            <Link href="/" className="btn btn-primary">{d.home}</Link>
            <Link href="/publications/" className="btn btn-outline">{d.publications}</Link>
            <Link href="/search/" className="btn btn-outline">{d.search}</Link>
          </div>
          <p lang="es" className="muted">
            {es.title}. {es.summary} <Link href="/es/">{es.home}</Link>
          </p>
        </div>
      </section>
    </SiteFrame>
  );
}
