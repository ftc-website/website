import MarkdownPage, { pageMetadata } from '@/components/MarkdownPage';

export const metadata = pageMetadata('privacy', '/privacy/');

export default function Page() {
  return <MarkdownPage name="privacy" />;
}
