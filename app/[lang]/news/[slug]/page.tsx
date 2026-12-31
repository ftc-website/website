import NewsItem, { newsItemMetadata, newsParams } from '@/views/NewsItem';
import type { Lang } from '@/lib/i18n';

export const generateStaticParams = newsParams;

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  return newsItemMetadata(lang as Lang, slug);
}

export default async function Page({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  return <NewsItem lang={lang as Lang} slug={slug} />;
}
