// Free landmark/city photos via the Wikimedia Action API. No key, no billing.
const WIKI_ENDPOINT = "https://en.wikipedia.org/w/api.php";

export const PLACEHOLDER_IMAGE = "/images/main_img_placeholder.jpg";

/**
 * Returns the best thumbnail Wikipedia associates with a search term, or null.
 */
export async function fetchWikimediaImage(query, size = 800) {
  if (!query) return null;

  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    generator: "search",
    gsrsearch: query,
    gsrlimit: "1",
    prop: "pageimages",
    piprop: "thumbnail",
    pithumbsize: String(size),
    origin: "*", // REQUIRED for anonymous browser CORS
  });

  try {
    const res = await fetch(`${WIKI_ENDPOINT}?${params.toString()}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data?.query?.pages?.[0]?.thumbnail?.source ?? null;
  } catch (err) {
    console.warn("Wikimedia image lookup failed for:", query, err);
    return null;
  }
}
