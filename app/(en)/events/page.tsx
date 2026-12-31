import Events, { eventsMetadata } from '@/views/Events';

export const metadata = eventsMetadata('en');

export default function Page() {
  return <Events lang="en" />;
}
