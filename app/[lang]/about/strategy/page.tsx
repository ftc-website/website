import MarkdownPage, { pageMetadata } from '@/components/MarkdownPage';
import type { Lang } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  return pageMetadata('strategy', '/about/strategy/', (await params).lang as Lang);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <MarkdownPage name="strategy" eyebrow="about" lang={(await params).lang as Lang} />;
}
