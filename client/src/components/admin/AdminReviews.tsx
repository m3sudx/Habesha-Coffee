"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import {
  deleteAdminReview,
  listAdminReviews,
  setReviewHidden,
  type AdminReview,
} from "@/lib/api/admin-reviews";
import { ApiError, type Pagination } from "@/lib/api/client";
import { Stars } from "@/components/reviews/Stars";
import { adminInput, ErrorNote, PageHeader, Pager, shortDate, TableSkeleton } from "./ui";

export function AdminReviews() {
  const { token } = useAuth();
  const [rating, setRating] = useState("");
  const [hidden, setHidden] = useState("");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [items, setItems] = useState<AdminReview[] | null>(null);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    listAdminReviews(token, { page, rating, hidden, q })
      .then((res) => {
        if (cancelled) return;
        setError(null);
        setItems(res.data);
        setPagination(res.pagination ?? null);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Could not load reviews.");
      });
    return () => {
      cancelled = true;
    };
  }, [token, page, rating, hidden, q, version]);

  async function act(id: string, action: () => Promise<unknown>) {
    setBusyId(id);
    setError(null);
    try {
      await action();
      setConfirmId(null);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "That did not work. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  function filterChange(set: (v: string) => void, value: string) {
    setItems(null);
    setPage(1);
    set(value);
  }

  return (
    <>
      <PageHeader title="Reviews" />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setItems(null);
          setPage(1);
          setQ(search.trim());
        }}
        className="mb-6 flex flex-wrap gap-3"
      >
        <input
          aria-label="Search reviews"
          placeholder="Search product, customer or text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${adminInput} max-w-sm`}
        />
        <select
          aria-label="Filter by rating"
          value={rating}
          onChange={(e) => filterChange(setRating, e.target.value)}
          className={`${adminInput} w-auto!`}
        >
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "star" : "stars"}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by visibility"
          value={hidden}
          onChange={(e) => filterChange(setHidden, e.target.value)}
          className={`${adminInput} w-auto!`}
        >
          <option value="">Visible and hidden</option>
          <option value="false">Visible</option>
          <option value="true">Hidden</option>
        </select>
        <button type="submit" className="h-11 rounded-full bg-forest px-6 text-sm font-semibold text-cream">
          Search
        </button>
      </form>

      <ErrorNote message={error} />
      {items === null && !error ? (
        <TableSkeleton />
      ) : items && items.length === 0 ? (
        <p className="rounded-2xl bg-sand px-5 py-8 text-center">No reviews match your filters.</p>
      ) : (
        items && (
          <ul className="flex flex-col gap-4">
            {items.map((r) => (
              <li
                key={r.id}
                className={`rounded-2xl border border-sand-dark p-5 ${r.isHidden ? "bg-sand/60" : "bg-cream"}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <Stars value={r.rating} />
                      {r.isHidden && (
                        <span className="rounded-full bg-brown px-2.5 py-0.5 text-xs font-semibold text-cream">
                          Hidden
                        </span>
                      )}
                    </div>
                    {r.title && <p className="mt-2 font-semibold text-forest">{r.title}</p>}
                    {r.body && <p className="mt-1 whitespace-pre-line text-sm">{r.body}</p>}
                    <p className="mt-3 text-xs">
                      <Link href={`/shop/${r.product.slug}`} className="font-semibold text-forest underline">
                        {r.product.name}
                      </Link>{" "}
                      · {r.customer.name} ({r.customer.email}) · {shortDate(r.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-none items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === r.id}
                      onClick={() => act(r.id, () => setReviewHidden(token!, r.id, !r.isHidden))}
                      className="flex items-center gap-1.5 rounded-full border-2 border-forest px-4 py-2 text-sm font-semibold text-forest hover:bg-sand disabled:opacity-50"
                    >
                      {r.isHidden ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
                      {r.isHidden ? "Show" : "Hide"}
                    </button>
                    {confirmId === r.id ? (
                      <>
                        <button
                          type="button"
                          disabled={busyId === r.id}
                          onClick={() => act(r.id, () => deleteAdminReview(token!, r.id))}
                          className="rounded-full bg-terracotta px-4 py-2 text-sm font-semibold text-cream disabled:opacity-50"
                        >
                          Delete for good
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmId(null)}
                          className="text-sm font-semibold text-forest underline"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmId(r.id)}
                        className="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-brown hover:bg-sand hover:text-terracotta"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )
      )}
      <Pager
        pagination={pagination}
        onPage={(p) => {
          setItems(null);
          setPage(p);
        }}
      />
    </>
  );
}
