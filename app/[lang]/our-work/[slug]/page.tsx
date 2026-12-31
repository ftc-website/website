import Project, { projectMetadata, projectParams } from '@/views/Project';
import type { Lang } from '@/lib/i18n';

export const generateStaticParams = projectParams;

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  return projectMetadata(lang as Lang, slug);
}

export default async function Page({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  return <Project lang={lang as Lang} slug={slug} />;
}
