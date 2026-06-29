import { useEffect, useState } from "react";
import { fetchWikimediaImage, PLACEHOLDER_IMAGE } from "@/Service/images";

/**
 * Resolves the best image for a place/hotel.
 * Priority: Wikimedia thumbnail (if useWikimedia) -> fallback (AI image_url) -> placeholder.
 */
export function usePlaceImage({ query, fallback = null, useWikimedia = true }) {
  const [imageUrl, setImageUrl] = useState(fallback || PLACEHOLDER_IMAGE);
  const [loading, setLoading] = useState(useWikimedia);

  useEffect(() => {
    let active = true;

    if (!useWikimedia) {
      setImageUrl(fallback || PLACEHOLDER_IMAGE);
      return;
    }

    (async () => {
      setLoading(true);
      const wiki = await fetchWikimediaImage(query);
      if (!active) return;
      setImageUrl(wiki || fallback || PLACEHOLDER_IMAGE);
      setLoading(false);
    })();

    return () => { active = false; };
  }, [query, fallback, useWikimedia]);

  return { imageUrl, loading };
}
