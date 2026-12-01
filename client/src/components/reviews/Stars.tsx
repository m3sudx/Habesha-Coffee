import { Star } from "lucide-react";

// Read-only stars. Fractions are shown by clipping a gold row over a grey row.
export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  const pct = Math.max(0, Math.min(5, value)) * 20;
  const row = (cls: string) => (
    <span className={`flex ${cls}`} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} size={size} className="flex-none" fill="currentColor" strokeWidth={0} />
      ))}
    </span>
  );
  return (
    <span className="relative inline-flex" role="img" aria-label={`${value} out of 5 stars`}>
      {row("text-sand-dark")}
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${pct}%` }}>
        {row("text-gold")}
      </span>
    </span>
  );
}

// "★★★★☆ 4.6 (12)" for product cards and the product page. Shows nothing without reviews.
export function RatingLine({
  rating,
  size = 16,
  href,
}: {
  rating: { average: number | null; count: number };
  size?: number;
  href?: string;
}) {
  if (!rating.count || rating.average === null) return null;
  const content = (
    <>
      <Stars value={rating.average} size={size} />
      <span className="text-sm font-semibold text-forest">{rating.average.toFixed(1)}</span>
      <span className="text-sm">
        ({rating.count} {rating.count === 1 ? "review" : "reviews"})
      </span>
    </>
  );
  const cls = "inline-flex items-center gap-2";
  return href ? (
    <a href={href} className={`${cls} hover:text-terracotta`}>
      {content}
    </a>
  ) : (
    <span className={cls}>{content}</span>
  );
}
