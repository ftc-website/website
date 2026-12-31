import Project, { projectMetadata, projectParams } from '@/views/Project';

export const generateStaticParams = projectParams;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return projectMetadata('en', (await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <Project lang="en" slug={(await params).slug} />;
}
