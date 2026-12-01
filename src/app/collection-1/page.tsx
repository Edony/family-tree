import { collectionOne, CollectionPage } from "@/components/ConceptCollections";

export const metadata = { title: "Collection 1" };

/** Collection 1: the six Next.js concepts, A to F. */
export default function CollectionOnePage() {
  return <CollectionPage number={1} items={collectionOne} />;
}
