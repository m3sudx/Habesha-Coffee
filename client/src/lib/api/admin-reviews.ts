import { api } from "./client";

export type AdminReview = {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  isHidden: boolean;
  createdAt: string;
  product: { name: string; slug: string };
  customer: { name: string; email: string };
};

export const listAdminReviews = (
  token: string,
  p: { page: number; rating?: string; hidden?: string; q?: string },
) => {
  const sp = new URLSearchParams({ page: String(p.page), limit: "10" });
  if (p.rating) sp.set("rating", p.rating);
  if (p.hidden) sp.set("hidden", p.hidden);
  if (p.q) sp.set("q", p.q);
  return api<AdminReview[]>(`/admin/reviews?${sp}`, { token, cache: "no-store" });
};

export const setReviewHidden = (token: string, id: string, isHidden: boolean) =>
  api<unknown>(`/admin/reviews/${id}/hidden`, { token, method: "PATCH", body: { isHidden } });

// Admins delete through the normal review route.
export const deleteAdminReview = (token: string, id: string) =>
  api<null>(`/reviews/${id}`, { token, method: "DELETE" });
