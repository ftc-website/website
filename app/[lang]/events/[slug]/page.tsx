import EventItem, { eventMetadata, eventParams } from '@/views/EventItem';
import type { Lang } from '@/lib/i18n';

export const generateStaticParams = eventParams;

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  return eventMetadata(lang as Lang, slug);
}

export default async function Page({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  return <EventItem lang={lang as Lang} slug={slug} />;
}
