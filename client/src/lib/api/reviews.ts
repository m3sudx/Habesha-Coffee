import { api } from "./client";

export type Review = {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  authorName: string;
  createdAt: string;
  updatedAt: string;
};

export type ReviewSummary = {
  average: number | null;
  count: number;
  distribution: Record<"1" | "2" | "3" | "4" | "5", number>;
};

export type ReviewSort = "newest" | "highest" | "lowest";

export type MyReviewStatus = {
  eligible: boolean;
  review: (Review & { isHidden: boolean }) | null;
};

export type ReviewInput = { rating: number; title: string; body: string };

export const listReviews = (slug: string, p: { page: number; sort: ReviewSort }) =>
  api<{ summary: ReviewSummary; reviews: Review[] }>(
    `/products/${encodeURIComponent(slug)}/reviews?page=${p.page}&limit=5&sort=${p.sort}`,
    { cache: "no-store" },
  );

export const getMyReview = (token: string, slug: string) =>
  api<MyReviewStatus>(`/products/${encodeURIComponent(slug)}/reviews/me`, {
    token,
    cache: "no-store",
  });

export const createReview = (token: string, slug: string, body: ReviewInput) =>
  api<Review>(`/products/${encodeURIComponent(slug)}/reviews`, { token, method: "POST", body });

export const updateReview = (token: string, id: string, body: ReviewInput) =>
  api<Review>(`/reviews/${id}`, { token, method: "PATCH", body });

export const deleteReview = (token: string, id: string) =>
  api<null>(`/reviews/${id}`, { token, method: "DELETE" });
