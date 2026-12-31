import MarkdownPage, { pageMetadata } from '@/components/MarkdownPage';

export const metadata = pageMetadata('secretariat', '/about/secretariat/');

export default function Page() {
  return <MarkdownPage name="secretariat" eyebrow="about" />;
}
