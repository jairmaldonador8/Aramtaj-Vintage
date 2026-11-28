import "server-only";
import { cacheLife, cacheTag } from "next/cache";

/**
 * Aram's Instagram feed for the "Available in Stories" band on the home page.
 *
 * Source: Instagram API with Instagram Login (graph.instagram.com), read-only, with a
 * long-lived token from her professional account (INSTAGRAM_ACCESS_TOKEN, server only).
 * Without a token, or if Meta fails, this returns null and the home keeps its
 * fallback band (her product photos linking to the profile).
 *
 * Media URLs from Instagram's CDN expire after a while, so the list is re-read every
 * hour (cacheLife "hours"); `revalidateTag("instagram")` forces it.
 */

const API = "https://graph.instagram.com";
const VERSION = process.env.INSTAGRAM_API_VERSION || "v23.0";

export type GramPost = {
  id: string;
  kind: "reel" | "video" | "image" | "carousel";
  /** Still image for the tile (the cover frame for reels/videos). */
  image: string;
  /** Playable MP4 for reels/videos (muted preview on hover). */
  video?: string;
  permalink: string;
  caption: string;
  timestamp: string;
  likes: number;
  comments: number;
};

export type GramFeed = {
  posts: GramPost[];
  /** Stories live right now (they only exist for 24 h). */
  activeStories: number;
};

type RawMedia = {
  id: string;
  caption?: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_product_type?: "FEED" | "REELS" | "STORY" | "AD";
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp: string;
  like_count?: number;
  comments_count?: number;
};

const FIELDS =
  "id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count";

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) {
      console.warn(`[instagram] ${res.status} ${(await res.text()).slice(0, 200)}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.warn("[instagram] request failed", err);
    return null;
  }
}

/**
 * Long-lived tokens last 60 days and can be refreshed once they are 24 h old.
 * Refreshing weekly keeps the token alive while the site gets traffic. If Meta
 * hands back a different string, it is used until the cache expires and logged
 * so INSTAGRAM_ACCESS_TOKEN can be updated in Vercel.
 */
async function refreshedToken(token: string): Promise<string> {
  "use cache";
  cacheLife("weeks");
  const data = await getJson<{ access_token?: string; expires_in?: number }>(
    `${API}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`,
  );
  if (data?.access_token && data.access_token !== token) {
    console.warn("[instagram] Meta returned a new token: update INSTAGRAM_ACCESS_TOKEN in Vercel.");
    return data.access_token;
  }
  return token;
}

function kindOf(m: RawMedia): GramPost["kind"] {
  if (m.media_product_type === "REELS") return "reel";
  if (m.media_type === "VIDEO") return "video";
  if (m.media_type === "CAROUSEL_ALBUM") return "carousel";
  return "image";
}

/** Engagement score: reels and videos get a boost, recent posts a small one. */
function score(p: GramPost): number {
  const engagement = p.likes + p.comments * 3;
  const motion = p.kind === "reel" || p.kind === "video" ? 1.6 : 1;
  const ageDays = (Date.now() - Date.parse(p.timestamp)) / 86_400_000;
  const freshness = ageDays < 30 ? 1.25 : ageDays < 120 ? 1.1 : 1;
  return (engagement + 1) * motion * freshness;
}

export async function getInstagramFeed(limit = 12): Promise<GramFeed | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("instagram");

  const envToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!envToken) return null;
  const token = await refreshedToken(envToken);

  const media = await getJson<{ data?: RawMedia[] }>(
    `${API}/${VERSION}/me/media?fields=${FIELDS}&limit=60&access_token=${encodeURIComponent(token)}`,
  );
  if (!media?.data?.length) return null;

  const posts: GramPost[] = media.data
    .filter((m) => m.permalink && (m.thumbnail_url || m.media_url))
    .map((m) => {
      const kind = kindOf(m);
      const isVideo = m.media_type === "VIDEO";
      return {
        id: m.id,
        kind,
        image: (isVideo ? m.thumbnail_url : m.media_url) ?? m.thumbnail_url ?? "",
        video: isVideo ? m.media_url : undefined,
        permalink: m.permalink,
        caption: (m.caption ?? "").trim(),
        timestamp: m.timestamp,
        likes: m.like_count ?? 0,
        comments: m.comments_count ?? 0,
      };
    })
    .filter((p) => p.image);

  // Her best pieces of content first, then keep them in a pleasant mix.
  const ranked = [...posts].sort((a, b) => score(b) - score(a)).slice(0, limit);

  // Stories are optional: the endpoint may not be available for every account type.
  const stories = await getJson<{ data?: unknown[] }>(
    `${API}/${VERSION}/me/stories?fields=id&access_token=${encodeURIComponent(token)}`,
  );

  return { posts: ranked, activeStories: stories?.data?.length ?? 0 };
}

/** Direct link to her Stories (opens the Instagram app on phones). */
export const STORIES_URL = (profileUrl: string) => {
  const handle = profileUrl.replace(/\/+$/, "").split("/").pop();
  return `https://www.instagram.com/stories/${handle}/`;
};
