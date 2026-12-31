import Home, { homeMetadata } from '@/views/Home';
import type { Lang } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  return homeMetadata((await params).lang as Lang);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <Home lang={(await params).lang as Lang} />;
}
