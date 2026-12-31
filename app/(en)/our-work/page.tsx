import OurWork, { ourWorkMetadata } from '@/views/OurWork';

export const metadata = ourWorkMetadata('en');

export default function Page() {
  return <OurWork lang="en" />;
}
