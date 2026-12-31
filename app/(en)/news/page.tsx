import NewsIndex, { newsMetadata } from '@/views/NewsIndex';

export const metadata = newsMetadata('en');

export default function Page() {
  return <NewsIndex lang="en" />;
}
