import { blobAccess, blobAuth, blobReady } from "@/lib/store";

// Serves images uploaded from the admin when the Vercel Blob store is private.
// Only files under cms/ with an image extension are served; each upload has a unique
// name, so responses are cached for a year by browsers and Vercel's CDN.
export const runtime = "nodejs";

const TYPES = { webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png" };
const SAFE = /^cms\/[a-z0-9][a-z0-9-]{0,150}\.(webp|jpe?g|png)$/;

export async function GET(request, { params }) {
  const { path = [] } = await params;
  const pathname = path.join("/");
  const match = SAFE.exec(pathname);
  if (!match || !blobReady()) return new Response("Not found", { status: 404 });

  try {
    const { get } = await import("@vercel/blob");
    const result = await get(pathname, {
      access: blobAccess(),
      ifNoneMatch: request.headers.get("if-none-match") || undefined,
      ...blobAuth(),
    });
    if (!result) return new Response("Not found", { status: 404 });

    const headers = {
      "Cache-Control": "public, max-age=31536000, immutable",
      ETag: result.blob.etag,
      "X-Content-Type-Options": "nosniff",
    };
    if (result.statusCode === 304) return new Response(null, { status: 304, headers });
    return new Response(result.stream, {
      headers: { ...headers, "Content-Type": TYPES[match[1]] },
    });
  } catch (err) {
    console.error("[media]", err?.message || err);
    return new Response("Image unavailable", { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
