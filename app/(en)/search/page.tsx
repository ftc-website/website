import Search, { searchMetadata } from '@/views/Search';

export const metadata = searchMetadata('en');

export default function Page() {
  return <Search lang="en" />;
}
