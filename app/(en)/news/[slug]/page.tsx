import NewsItem, { newsItemMetadata, newsParams } from '@/views/NewsItem';

export const generateStaticParams = newsParams;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return newsItemMetadata('en', (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <NewsItem lang="en" slug={(await params).slug} />;
}
