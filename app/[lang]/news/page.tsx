import NewsIndex, { newsMetadata } from '@/views/NewsIndex';
import type { Lang } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  return newsMetadata((await params).lang as Lang);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <NewsIndex lang={(await params).lang as Lang} />;
}
