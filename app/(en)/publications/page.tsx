import Publications, { publicationsMetadata } from '@/views/Publications';

export const metadata = publicationsMetadata('en');

export default function Page() {
  return <Publications lang="en" />;
}
