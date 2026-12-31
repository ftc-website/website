import Publication, { publicationMetadata, publicationParams } from '@/views/Publication';
import type { Lang } from '@/lib/i18n';

export const generateStaticParams = publicationParams;

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  return publicationMetadata(lang as Lang, slug);
}

export default async function Page({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  return <Publication lang={lang as Lang} slug={slug} />;
}
