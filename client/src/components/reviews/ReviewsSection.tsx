"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { ApiError, type Pagination } from "@/lib/api/client";
import {
  createReview,
  deleteReview,
  getMyReview,
  listReviews,
  updateReview,
  type MyReviewStatus,
  type Review,
  type ReviewInput,
  type ReviewSort,
  type ReviewSummary,
} from "@/lib/api/reviews";
import { btnPrimary } from "@/components/ui/styles";
import { formatDate } from "@/components/orders/helpers";
import { ReviewForm } from "./ReviewForm";
import { Stars } from "./Stars";

type ListData = { summary: ReviewSummary; reviews: Review[]; pagination: Pagination | null };

export function ReviewsSection({ slug, productName }: { slug: string; productName: string }) {
  const { token, status } = useAuth();
  const [sort, setSort] = useState<ReviewSort>("newest");
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0); // bump to reload after a change
  const [data, setData] = useState<ListData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mine, setMine] = useState<MyReviewStatus | null>(null);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listReviews(slug, { page, sort })
      .then((res) => {
        if (cancelled) return;
        setError(null);
        setData({ ...res.data, pagination: res.pagination ?? null });
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Could not load reviews.");
      });
    return () => {
      cancelled = true;
    };
  }, [slug, page, sort, version]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    getMyReview(token, slug)
      .then((res) => {
        if (!cancelled) setMine(res.data);
      })
      .catch(() => {
        if (!cancelled) setMine(null);
      });
    return () => {
      cancelled = true;
    };
  }, [token, slug, version]);

  const reload = () => setVersion((v) => v + 1);
  const myStatus = token ? mine : null; // ignore a stale answer after logging out

  async function handleCreate(input: ReviewInput) {
    await createReview(token!, slug, input);
    setPage(1);
    reload();
  }

  async function handleUpdate(input: ReviewInput) {
    await updateReview(token!, myStatus!.review!.id, input);
    setEditing(false);
    reload();
  }

  async function handleDelete() {
    setActionError(null);
    try {
      await deleteReview(token!, myStatus!.review!.id);
      setConfirmDelete(false);
      setPage(1);
      reload();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not delete your review.");
    }
  }

  const summary = data?.summary;
  const myReview = myStatus?.review ?? null;

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="mt-20 scroll-mt-8">
      <h2 id="reviews-heading" className="text-3xl font-medium">
        Customer Reviews
      </h2>

      <div className="mt-8 grid gap-10 lg:grid-cols-[320px_1fr]">
        {/* Left: summary and the write-a-review area */}
        <div className="flex flex-col gap-8">
          {summary && summary.count > 0 && summary.average !== null ? (
            <div className="rounded-2xl border border-sand-dark bg-cream p-6">
              <div className="flex items-center gap-3">
                <p className="font-serif text-5xl font-medium text-forest">{summary.average.toFixed(1)}</p>
                <div>
                  <Stars value={summary.average} size={20} />
                  <p className="mt-1 text-sm">
                    {summary.count} {summary.count === 1 ? "review" : "reviews"}
                  </p>
                </div>
              </div>
              <ul className="mt-5 flex flex-col gap-2" aria-label="Rating breakdown">
                {(["5", "4", "3", "2", "1"] as const).map((n) => {
                  const count = summary.distribution[n];
                  const pct = (count / summary.count) * 100;
                  return (
                    <li key={n} className="flex items-center gap-3 text-sm">
                      <span className="w-12 flex-none">{n === "1" ? "1 star" : `${n} stars`}</span>
                      <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-sand" aria-hidden="true">
                        <span className="block h-full rounded-full bg-gold" style={{ width: `${pct}%` }} />
                      </span>
                      <span className="w-6 flex-none text-right">{count}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            data && (
              <p className="rounded-2xl bg-sand px-5 py-6">
                No reviews yet. Be the first to share what you think of {productName}.
              </p>
            )
          )}

          <WriteArea
            status={status}
            slug={slug}
            mine={myStatus}
            myReview={myReview}
            editing={editing}
            setEditing={setEditing}
            confirmDelete={confirmDelete}
            setConfirmDelete={setConfirmDelete}
            actionError={actionError}
            onCreate={handleCreate}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        </div>

        {/* Right: the list */}
        <div aria-live="polite">
          {error ? (
            <p role="alert" className="rounded-2xl bg-terracotta/10 px-4 py-3 text-sm font-medium text-terracotta">
              {error}
            </p>
          ) : !data ? (
            <div className="flex flex-col gap-4" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-28 animate-pulse rounded-2xl bg-sand" />
              ))}
            </div>
          ) : data.reviews.length > 0 ? (
            <>
              <div className="mb-4 flex items-center justify-end gap-2 text-sm">
                <label htmlFor="review-sort">Sort by</label>
                <select
                  id="review-sort"
                  value={sort}
                  onChange={(e) => {
                    setPage(1);
                    setSort(e.target.value as ReviewSort);
                  }}
                  className="h-10 rounded-full border-2 border-sand-dark bg-cream px-4 text-forest"
                >
                  <option value="newest">Newest</option>
                  <option value="highest">Highest rated</option>
                  <option value="lowest">Lowest rated</option>
                </select>
              </div>
              <ul className="divide-y divide-sand-dark border-y border-sand-dark">
                {data.reviews.map((r) => (
                  <li key={r.id} className="py-6">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Stars value={r.rating} />
                      {r.title && <h3 className="text-lg font-semibold">{r.title}</h3>}
                    </div>
                    {r.body && <p className="mt-2 whitespace-pre-line">{r.body}</p>}
                    <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <span className="font-medium text-forest">{r.authorName}</span>
                      <span className="flex items-center gap-1 text-forest-light">
                        <BadgeCheck size={15} aria-hidden="true" />
                        Verified purchase
                      </span>
                      <span>{formatDate(r.createdAt)}</span>
                    </p>
                  </li>
                ))}
              </ul>
              {data.pagination && data.pagination.totalPages > 1 && (
                <nav aria-label="Review pages" className="mt-6 flex items-center justify-between">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage(page - 1)}
                    className="rounded-full border-2 border-forest px-5 py-2 text-sm font-semibold text-forest disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-sm">
                    Page {data.pagination.page} of {data.pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= data.pagination.totalPages}
                    onClick={() => setPage(page + 1)}
                    className="rounded-full border-2 border-forest px-5 py-2 text-sm font-semibold text-forest disabled:opacity-40"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function WriteArea({
  status,
  slug,
  mine,
  myReview,
  editing,
  setEditing,
  confirmDelete,
  setConfirmDelete,
  actionError,
  onCreate,
  onUpdate,
  onDelete,
}: {
  status: string;
  slug: string;
  mine: MyReviewStatus | null;
  myReview: MyReviewStatus["review"];
  editing: boolean;
  setEditing: (v: boolean) => void;
  confirmDelete: boolean;
  setConfirmDelete: (v: boolean) => void;
  actionError: string | null;
  onCreate: (i: ReviewInput) => Promise<void>;
  onUpdate: (i: ReviewInput) => Promise<void>;
  onDelete: () => void;
}) {
  const box = "rounded-2xl border border-sand-dark bg-cream p-6";

  if (status === "loading") return null;

  if (status !== "authenticated") {
    return (
      <div className={box}>
        <h3 className="text-xl font-semibold">Bought this coffee?</h3>
        <p className="mt-1 text-sm">Log in to share your review.</p>
        <Link href={`/login?next=/shop/${slug}`} className={`${btnPrimary} mt-4`}>
          Log in
        </Link>
      </div>
    );
  }

  if (!mine) return null; // still loading

  if (myReview) {
    if (editing) {
      return (
        <div className={box}>
          <h3 className="mb-4 text-xl font-semibold">Edit your review</h3>
          <ReviewForm
            initial={{ rating: myReview.rating, title: myReview.title ?? "", body: myReview.body ?? "" }}
            submitLabel="Save changes"
            onSubmit={onUpdate}
            onCancel={() => setEditing(false)}
          />
        </div>
      );
    }
    return (
      <div className={box}>
        <h3 className="text-xl font-semibold">Your review</h3>
        <div className="mt-3">
          <Stars value={myReview.rating} />
          {myReview.title && <p className="mt-1 font-semibold text-forest">{myReview.title}</p>}
          {myReview.body && <p className="mt-1 whitespace-pre-line text-sm">{myReview.body}</p>}
        </div>
        {myReview.isHidden && (
          <p role="status" className="mt-3 rounded-xl bg-terracotta/10 px-3 py-2 text-sm font-medium text-terracotta">
            This review is hidden from the shop by our team.
          </p>
        )}
        {actionError && (
          <p role="alert" className="mt-3 text-sm font-medium text-terracotta">
            {actionError}
          </p>
        )}
        {confirmDelete ? (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-forest">Delete your review?</span>
            <button
              type="button"
              onClick={onDelete}
              className="rounded-full bg-terracotta px-5 py-2 text-sm font-semibold text-cream"
            >
              Yes, delete
            </button>
            <button type="button" onClick={() => setConfirmDelete(false)} className="text-sm font-semibold text-forest underline">
              Keep it
            </button>
          </div>
        ) : (
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-full border-2 border-forest px-5 py-2 text-sm font-semibold text-forest hover:bg-sand"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="rounded-full px-5 py-2 text-sm font-semibold text-brown hover:bg-sand hover:text-terracotta"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    );
  }

  if (!mine.eligible) {
    return (
      <p className="rounded-2xl bg-sand px-5 py-4 text-sm">
        Only customers who bought this coffee can review it.
      </p>
    );
  }

  return (
    <div className={box}>
      <h3 className="mb-4 text-xl font-semibold">Write a review</h3>
      <ReviewForm submitLabel="Submit review" onSubmit={onCreate} />
    </div>
  );
}
