import Image from "next/image";
import { photos } from "@/data/photos";
import type { PhotoKey } from "@/data/photos";

interface PhotoProps {
  id: PhotoKey;
  /** Usually "h-full w-full object-cover" inside a sized wrapper. */
  className?: string;
  /** Hint for the browser about how wide the photo is shown. */
  sizes?: string;
  /** Load straight away. Use for the first large photo on a page. */
  eager?: boolean;
  alt?: string;
}

/**
 * Renders one placeholder photo by its key. The only styling it carries is
 * the focal point of the photo, so each concept frames pictures its own way.
 */
export function Photo({ id, className, sizes = "100vw", eager = false, alt }: PhotoProps) {
  const photo = photos[id];
  return (
    <Image
      src={photo.src}
      alt={alt ?? photo.alt}
      width={photo.width}
      height={photo.height}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      className={className}
      style={photo.focus ? { objectPosition: photo.focus } : undefined}
    />
  );
}
