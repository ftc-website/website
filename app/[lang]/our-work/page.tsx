import OurWork, { ourWorkMetadata } from '@/views/OurWork';
import type { Lang } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  return ourWorkMetadata((await params).lang as Lang);
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <OurWork lang={(await params).lang as Lang} />;
}
