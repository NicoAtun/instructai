// YouTube URL helpers.
//
// Parses the two common YouTube URL formats (youtu.be/SHORT and
// youtube.com/watch?v=ID) and returns the canonical embed URL, the bare video
// id, or a hqdefault thumbnail URL. All helpers return null for empty or
// unrecognized input so callers can fall back to a stored thumbnailUrl.

const EMBED_BASE = "https://www.youtube.com/embed/";
const THUMBNAIL_BASE = "https://img.youtube.com/vi/";

/**
 * Extract the 11-character YouTube video id from a URL.
 *
 * Supports:
 *   - https://youtu.be/VIDEO_ID
 *   - https://www.youtube.com/watch?v=VIDEO_ID
 *   - http://youtu.be/VIDEO_ID?t=123
 *   - https://www.youtube.com/embed/VIDEO_ID
 *
 * Returns null for empty/invalid URLs or ids that are not 11 chars long.
 */
export function getYouTubeVideoId(videoUrl: string): string | null {
  if (!videoUrl || typeof videoUrl !== "string") return null;
  const trimmed = videoUrl.trim();
  if (trimmed.length === 0) return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "");

  // youtu.be/VIDEO_ID — id is the first path segment.
  if (host === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0];
    return isValidId(id) ? id : null;
  }

  // youtube.com — handle watch?v=, /embed/VIDEO_ID, /shorts/VIDEO_ID.
  if (host === "youtube.com" || host === "m.youtube.com") {
    const vParam = url.searchParams.get("v");
    if (vParam && isValidId(vParam)) return vParam;

    const segments = url.pathname.split("/").filter(Boolean);
    if (segments.length >= 2) {
      const [kind, id] = segments;
      if ((kind === "embed" || kind === "shorts") && isValidId(id)) {
        return id;
      }
    }
  }

  return null;
}

/**
 * Returns the YouTube embed URL (https://www.youtube.com/embed/VIDEO_ID)
 * for the given video URL, or null if the URL cannot be parsed.
 */
export function getYouTubeEmbedUrl(videoUrl: string): string | null {
  const id = getYouTubeVideoId(videoUrl);
  return id === null ? null : `${EMBED_BASE}${id}`;
}

/**
 * Returns the YouTube hqdefault thumbnail URL
 * (https://img.youtube.com/vi/VIDEO_ID/hqdefault.jpg) for the given video
 * URL, or null if the URL cannot be parsed. Useful as a fallback when a
 * case study's stored thumbnailUrl is empty.
 */
export function getYouTubeThumbnailUrl(videoUrl: string): string | null {
  const id = getYouTubeVideoId(videoUrl);
  return id === null ? null : `${THUMBNAIL_BASE}${id}/hqdefault.jpg`;
}

function isValidId(id: string | undefined): id is string {
  // YouTube ids are exactly 11 characters of [A-Za-z0-9_-].
  return (
    typeof id === "string" && id.length === 11 && /^[A-Za-z0-9_-]+$/.test(id)
  );
}
