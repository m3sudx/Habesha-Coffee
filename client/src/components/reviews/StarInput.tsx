"use client";

import { Star } from "lucide-react";

const LABELS = ["Poor", "Fair", "Good", "Very good", "Excellent"];

// A radio group, so it works with the keyboard (arrow keys) and screen readers.
export function StarInput({
  value,
  onChange,
  describedBy,
}: {
  value: number;
  onChange: (v: number) => void;
  describedBy?: string;
}) {
  return (
    <div role="radiogroup" aria-label="Your rating" aria-describedby={describedBy} className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <label key={n} className="cursor-pointer rounded-full p-1 has-focus-visible:outline-2 has-focus-visible:outline-forest">
          <input
            type="radio"
            name="rating"
            value={n}
            checked={value === n}
            onChange={() => onChange(n)}
            className="sr-only"
            aria-label={`${n} ${n === 1 ? "star" : "stars"}, ${LABELS[n - 1]}`}
          />
          <Star
            size={30}
            strokeWidth={1.5}
            aria-hidden="true"
            className={n <= value ? "text-gold" : "text-sand-dark"}
            fill={n <= value ? "currentColor" : "none"}
          />
        </label>
      ))}
      <span className="ml-2 text-sm font-medium text-forest" aria-live="polite">
        {value ? LABELS[value - 1] : ""}
      </span>
    </div>
  );
}
