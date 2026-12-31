import MarkdownPage, { pageMetadata } from '@/components/MarkdownPage';
import type { Lang } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  return pageMetadata('secretariat', '/about/secretariat/', (await params).lang as Lang);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <MarkdownPage name="secretariat" eyebrow="about" lang={(await params).lang as Lang} />;
}
