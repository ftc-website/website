import Search, { searchMetadata } from '@/views/Search';
import type { Lang } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  return searchMetadata((await params).lang as Lang);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <Search lang={(await params).lang as Lang} />;
}
