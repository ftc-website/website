import SiteFrame from '@/components/SiteFrame';

// English pages (the default language, at the root of the site).
export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <SiteFrame lang="en">{children}</SiteFrame>;
}
