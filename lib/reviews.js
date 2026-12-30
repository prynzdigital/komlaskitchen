// Combines saved reviews (Admin → Reviews) with the live Google feed when it is set up.
// Safe for client and server. Live Google reviews replace the saved Google ones; reviews
// from other places (Facebook, WhatsApp…) are always kept. Hidden reviews, reviews with no
// text and reviews below the owner's minimum star rating are left out.
export function mergeReviews(cms, google) {
  const minRating = Number(cms?.minRating) || 1;
  const live = google?.reviews?.length ? google : null;
  const data = live
    ? {
        ...cms,
        rating: live.rating ?? cms.rating,
        count: live.count || cms.count,
        mapsUrl: live.mapsUrl || cms.mapsUrl,
        reviews: [
          ...live.reviews.map((r) => ({ source: "google", ...r })),
          ...(cms.reviews || []).filter((r) => r.source && r.source !== "google"),
        ],
      }
    : cms;
  return {
    ...data,
    reviews: (data.reviews || []).filter((r) => !r.hidden && r.text && (Number(r.rating) || 5) >= minRating),
  };
}

export const reviewInitials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
