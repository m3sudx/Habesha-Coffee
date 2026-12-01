import { pool } from "../../config/db.js";
import { AppError } from "../../utils/error.js";
import type { AdminReviewListQuery } from "./admin-review.schema.js";

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

type Row = {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  is_hidden: boolean;
  created_at: Date;
  product_name: string;
  product_slug: string;
  user_name: string;
  user_email: string;
};

function toAdminReview(r: Row) {
  return {
    id: r.id,
    rating: r.rating,
    title: r.title,
    body: r.body,
    isHidden: r.is_hidden,
    createdAt: r.created_at,
    product: { name: r.product_name, slug: r.product_slug },
    customer: { name: r.user_name, email: r.user_email },
  };
}

const SELECT = `
  SELECT r.id, r.rating, r.title, r.body, r.is_hidden, r.created_at,
         p.name AS product_name, p.slug AS product_slug,
         u.name AS user_name, u.email AS user_email
    FROM reviews r
    JOIN products p ON p.id = r.product_id
    JOIN users u ON u.id = r.user_id`;

export async function listAdminReviews({ page, limit, rating, hidden, q }: AdminReviewListQuery) {
  const conditions: string[] = [];
  const params: unknown[] = [];
  const add = (v: unknown) => {
    params.push(v);
    return `$${params.length}`;
  };

  if (rating !== undefined) conditions.push(`r.rating = ${add(rating)}`);
  if (hidden !== undefined) conditions.push(`r.is_hidden = ${add(hidden === "true")}`);
  if (q) {
    const p = add(`%${escapeLike(q)}%`);
    conditions.push(
      `(p.name ILIKE ${p} OR u.name ILIKE ${p} OR u.email ILIKE ${p} OR r.title ILIKE ${p} OR r.body ILIKE ${p})`,
    );
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const countParams = [...params];
  const [count, data] = await Promise.all([
    pool.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total
         FROM reviews r
         JOIN products p ON p.id = r.product_id
         JOIN users u ON u.id = r.user_id ${where}`,
      countParams,
    ),
    pool.query<Row>(
      `${SELECT} ${where} ORDER BY r.created_at DESC, r.id LIMIT ${add(limit)} OFFSET ${add((page - 1) * limit)}`,
      params,
    ),
  ]);

  const total = count.rows[0]!.total;
  return {
    items: data.rows.map(toAdminReview),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

// Hide a review from the shop (or show it again) without deleting it.
export async function setReviewHidden(reviewId: string, isHidden: boolean) {
  const { rows } = await pool.query<{ id: string }>(
    "UPDATE reviews SET is_hidden = $2, updated_at = now() WHERE id = $1 RETURNING id",
    [reviewId, isHidden],
  );
  if (!rows[0]) throw new AppError("Review not found", 404);

  const full = await pool.query<Row>(`${SELECT} WHERE r.id = $1`, [reviewId]);
  return toAdminReview(full.rows[0]!);
}
