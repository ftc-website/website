import Publications, { publicationsMetadata } from '@/views/Publications';
import type { Lang } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  return publicationsMetadata((await params).lang as Lang);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <Publications lang={(await params).lang as Lang} />;
}
