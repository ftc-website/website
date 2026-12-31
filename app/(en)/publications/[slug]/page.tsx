import Publication, { publicationMetadata, publicationParams } from '@/views/Publication';

export const generateStaticParams = publicationParams;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return publicationMetadata('en', (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <Publication lang="en" slug={(await params).slug} />;
}
