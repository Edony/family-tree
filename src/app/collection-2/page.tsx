import { collectionTwo, CollectionPage } from "@/components/ConceptCollections";

export const metadata = { title: "Collection 2" };

/** Collection 2: Heartwood, Keepsake and Quiet Archive (static pages in /public/concepts-2). */
export default function CollectionTwoPage() {
  return <CollectionPage number={2} items={collectionTwo} />;
}
