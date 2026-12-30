"use client";
import { useSite } from "@/components/SiteDataProvider";
import { mergeReviews, reviewInitials } from "@/lib/reviews";

const SOURCES = {
  google: { icon: "fab fa-google", label: "Google" },
  facebook: { icon: "fab fa-facebook-f", label: "Facebook" },
  instagram: { icon: "fab fa-instagram", label: "Instagram" },
  whatsapp: { icon: "fab fa-whatsapp", label: "WhatsApp" },
  text: { icon: "fas fa-comment-dots", label: "a message" },
};
const MIN_PER_LOOP = 8; // cards in one pass, so the strip is always wider than the screen
const SECONDS_PER_CARD = 7;

const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);

// Continuous, slowly scrolling strip of customer reviews shown above the footer on every
// page. Pauses on hover; people who prefer reduced motion get a swipeable row instead.
export default function ReviewsMarquee() {
  const site = useSite();
  const cms = site.reviews;
  const data = mergeReviews(cms, site.google);
  const rating = Number(data.rating) || null;

  const base = [
    ...(rating ? [{ kind: "rating" }] : []),
    ...data.reviews.map((r) => ({ kind: "review", ...r })),
    ...(cms.reviewUrl ? [{ kind: "write" }] : []),
  ];
  if (!data.reviews.length) return null;

  const loop = [];
  while (loop.length < MIN_PER_LOOP) loop.push(...base);
  const duration = `${loop.length * SECONDS_PER_CARD}s`;

  const card = (c, i, copy) => {
    const key = `${copy}-${i}`;
    const hidden = copy === "b" ? { "aria-hidden": true, tabIndex: -1 } : {};
    if (c.kind === "rating")
      return (
        <a key={key} className={`rm-card rm-rating${copy === "b" ? " rm-dup" : ""}`} href={data.mapsUrl} target="_blank" rel="noopener noreferrer" {...hidden}>
          <i className="fab fa-google" aria-hidden="true" />
          <strong>{rating.toFixed(1)}</strong>
          <span className="rm-stars">{stars(Math.round(rating))}</span>
          <small>
            {data.count} Google review{data.count === 1 ? "" : "s"} · Read all
          </small>
        </a>
      );
    if (c.kind === "write")
      return (
        <a key={key} className={`rm-card rm-write${copy === "b" ? " rm-dup" : ""}`} href={cms.reviewUrl} target="_blank" rel="noopener noreferrer" {...hidden}>
          <i className="fas fa-pen" aria-hidden="true" />
          <b>Loved your meal?</b>
          <span>Leave us a Google review</span>
        </a>
      );
    const src = SOURCES[c.source] || SOURCES.google;
    const n = Math.min(5, Math.max(1, Math.round(Number(c.rating) || 5)));
    return (
      <figure key={key} className={`rm-card rm-review${copy === "b" ? " rm-dup" : ""}`} {...(copy === "b" ? { "aria-hidden": true } : {})}>
        <div className="rm-top">
          <span className="rm-stars" aria-label={`${n} out of 5 stars`}>
            {stars(n)}
          </span>
          <i className={src.icon} aria-label={`Posted on ${src.label}`} />
        </div>
        <blockquote>&ldquo;{c.text}&rdquo;</blockquote>
        <figcaption>
          {c.photo ? (
            <img src={c.photo} alt="" width={34} height={34} loading="lazy" referrerPolicy="no-referrer" />
          ) : (
            <span className="rm-avatar">{reviewInitials(c.author)}</span>
          )}
          <span>
            <b>{c.author}</b>
            {c.when && <small>{c.when}</small>}
          </span>
        </figcaption>
      </figure>
    );
  };

  return (
    <section className="rm" aria-label="Customer reviews">
      <div className="container rm-head">
        <div>
          <span className="rm-eyebrow">Reviews</span>
          <h2>
            What our <em>customers</em> say
          </h2>
        </div>
        <div className="rm-links">
          <a href={data.mapsUrl} target="_blank" rel="noopener noreferrer">
            <i className="fab fa-google" aria-hidden="true" /> All reviews
          </a>
          {cms.reviewUrl && (
            <a href={cms.reviewUrl} target="_blank" rel="noopener noreferrer" className="rm-cta">
              <i className="fas fa-pen" aria-hidden="true" /> Write a review
            </a>
          )}
        </div>
      </div>
      <div className="rm-viewport">
        <div className="rm-track" style={{ animationDuration: duration }}>
          {loop.map((c, i) => card(c, i, "a"))}
          {loop.map((c, i) => card(c, i, "b"))}
        </div>
      </div>
    </section>
  );
}
