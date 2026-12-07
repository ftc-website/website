import type { Metadata } from 'next';
import '@fontsource/archivo/400.css';
import '@fontsource/archivo/500.css';
import '@fontsource/archivo/600.css';
import '@fontsource/archivo/700.css';
import '@fontsource/archivo/800.css';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { site, socials } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.shortName}` },
  description: site.description,
  icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }, { url: '/favicon.ico' }], apple: '/apple-touch-icon.png' },
  openGraph: { siteName: site.name, type: 'website', images: ['/icon-512.png'] },
  // Preview builds ask search engines not to index the site.
  robots: site.isPreview ? { index: false, follow: false } : { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="sr-only">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        {/* Tells search engines which social accounts belong to the FTC. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: site.name,
              url: site.url,
              logo: `${site.url}/icon-512.png`,
              email: site.contactEmail,
              sameAs: socials.map((s) => s.href),
            }),
          }}
        />
        {/* Cloudflare Web Analytics: cookie-free visit counts. Active only when the token is set. */}
        {site.cfAnalyticsToken && (
          <script
            type="module"
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: site.cfAnalyticsToken })}
          />
        )}
      </body>
    </html>
  );
}
