"use client";

import { useState } from "react";
import { ApiError } from "@/lib/api/client";
import type { ReviewInput } from "@/lib/api/reviews";
import { btnPrimary } from "@/components/ui/styles";
import { StarInput } from "./StarInput";

const field = "w-full rounded-2xl border-2 border-sand-dark bg-cream px-4 py-3 text-forest";

export function ReviewForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: ReviewInput;
  submitLabel: string;
  onSubmit: (input: ReviewInput) => Promise<void>;
  onCancel?: () => void;
}) {
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rating) {
      setError("Choose a star rating.");
      return;
    }
    setError(null);
    setPending(true);
    try {
      await onSubmit({ rating, title: title.trim(), body: body.trim() });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save your review. Please try again.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div>
        <p className="mb-1 text-sm font-semibold text-forest">Your rating</p>
        <StarInput value={rating} onChange={setRating} describedBy={error ? "review-error" : undefined} />
      </div>

      <div>
        <label htmlFor="review-title" className="text-sm font-semibold text-forest">
          Title <span className="font-normal text-brown">(optional)</span>
        </label>
        <input
          id="review-title"
          value={title}
          maxLength={120}
          onChange={(e) => setTitle(e.target.value)}
          className={`${field} mt-1.5 h-12 rounded-full`}
        />
      </div>

      <div>
        <label htmlFor="review-body" className="text-sm font-semibold text-forest">
          Your review <span className="font-normal text-brown">(optional)</span>
        </label>
        <textarea
          id="review-body"
          value={body}
          maxLength={2000}
          rows={4}
          onChange={(e) => setBody(e.target.value)}
          className={`${field} mt-1.5`}
        />
        <p className="mt-1 text-right text-xs">{body.length}/2000</p>
      </div>

      {error && (
        <p id="review-error" role="alert" className="text-sm font-medium text-terracotta">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className={`${btnPrimary} px-8`}>
          {pending ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border-2 border-forest px-6 py-2.5 text-sm font-semibold text-forest hover:bg-sand"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
