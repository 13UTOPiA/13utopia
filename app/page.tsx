import HomePageClient from './HomePageClient';

/** Server route shell — keeps MetadataOutlet streaming stable under Next 16. */
export default function Page() {
  return <HomePageClient />;
}
