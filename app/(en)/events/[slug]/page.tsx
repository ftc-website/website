import EventItem, { eventMetadata, eventParams } from '@/views/EventItem';

export const generateStaticParams = eventParams;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return eventMetadata('en', (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <EventItem lang="en" slug={(await params).slug} />;
}
