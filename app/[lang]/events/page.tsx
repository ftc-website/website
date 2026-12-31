import Events, { eventsMetadata } from '@/views/Events';
import type { Lang } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  return eventsMetadata((await params).lang as Lang);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <Events lang={(await params).lang as Lang} />;
}
