import { notFound } from 'next/navigation';
import SiteFrame from '@/components/SiteFrame';
import { isLang, prefixedLocales, t, type Lang } from '@/lib/i18n';

// Pages in every language other than English, under /<lang>/ (e.g. /es/).
export const dynamicParams = false;
export const generateStaticParams = () => prefixedLocales.map((lang) => ({ lang }));

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return isLang(lang) ? { description: t(lang).siteDescription } : {};
}

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <SiteFrame lang={lang as Lang}>{children}</SiteFrame>;
}
