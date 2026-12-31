import MarkdownPage, { pageMetadata } from '@/components/MarkdownPage';

export const metadata = pageMetadata('about', '/about/');

export default function Page() {
  return <MarkdownPage name="about" eyebrow="about" />;
}
