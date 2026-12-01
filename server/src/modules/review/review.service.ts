import { pool } from "../../config/db.js";
import { AppError } from "../../utils/error.js";
import type { CreateReviewInput, ReviewListQuery, UpdateReviewInput } from "./review.schema.js";

// Only an order that was paid counts. A pending or cancelled order does not.
const PAID_STATUSES = "('paid', 'shipped', 'delivered')";

type ReviewRow = {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  is_hidden: boolean;
  author_name: string;
  created_at: Date;
  updated_at: Date;
};

// "Selam Bekele" -> "Selam B." so the shop does not show full names of customers.
export function displayName(full: string): string {
  const parts = full.trim().split(/\s+/);
  if (parts.length < 2) return parts[0] ?? "Customer";
  return `${parts[0]} ${parts[parts.length - 1]![0]!.toUpperCase()}.`;
}

function toReview(r: ReviewRow) {
  return {
    id: r.id,
    rating: r.rating,
    title: r.title,
    body: r.body,
    authorName: displayName(r.author_name),
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

async function getActiveProductId(slug: string): Promise<string> {
  const { rows } = await pool.query<{ id: string }>(
    "SELECT id FROM products WHERE slug = $1 AND is_active = true",
    [slug],
  );
  if (!rows[0]) throw new AppError("Product not found", 404);
  return rows[0].id;
}

async function hasBought(userId: string, productId: string): Promise<boolean> {
  const { rows } = await pool.query<{ ok: boolean }>(
    `SELECT EXISTS (
       SELECT 1
         FROM orders o
         JOIN order_items i ON i.order_id = o.id
         JOIN product_variants v ON v.id = i.variant_id
        WHERE o.user_id = $1 AND v.product_id = $2 AND o.status IN ${PAID_STATUSES}
     ) AS ok`,
    [userId, productId],
  );
  return rows[0]!.ok;
}

const ORDER_SQL: Record<ReviewListQuery["sort"], string> = {
  newest: "r.created_at DESC, r.id",
  highest: "r.rating DESC, r.created_at DESC, r.id",
  lowest: "r.rating ASC, r.created_at DESC, r.id",
};

// Public: the rating summary and one page of visible reviews.
export async function listProductReviews(slug: string, { page, limit, sort }: ReviewListQuery) {
  const productId = await getActiveProductId(slug);

  const [summaryResult, listResult] = await Promise.all([
    pool.query<{ rating: number; n: number }>(
      `SELECT rating, COUNT(*)::int AS n
         FROM reviews WHERE product_id = $1 AND is_hidden = false
        GROUP BY rating`,
      [productId],
    ),
    pool.query<ReviewRow>(
      `SELECT r.id, r.rating, r.title, r.body, r.is_hidden, u.name AS author_name,
              r.created_at, r.updated_at
         FROM reviews r
         JOIN users u ON u.id = r.user_id
        WHERE r.product_id = $1 AND r.is_hidden = false
        ORDER BY ${ORDER_SQL[sort]}
        LIMIT $2 OFFSET $3`,
      [productId, limit, (page - 1) * limit],
    ),
  ]);

  const distribution: Record<string, number> = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
  let count = 0;
  let sum = 0;
  for (const row of summaryResult.rows) {
    distribution[String(row.rating)] = row.n;
    count += row.n;
    sum += row.rating * row.n;
  }

  return {
    summary: {
      average: count ? Math.round((sum / count) * 10) / 10 : null,
      count,
      distribution,
    },
    reviews: listResult.rows.map(toReview),
    pagination: { page, limit, total: count, totalPages: Math.ceil(count / limit) },
  };
}

// For the logged-in customer: can they write a review, and do they already have one?
export async function getMyReviewStatus(userId: string, slug: string) {
  const productId = await getActiveProductId(slug);

  const [bought, mine] = await Promise.all([
    hasBought(userId, productId),
    pool.query<ReviewRow>(
      `SELECT r.id, r.rating, r.title, r.body, r.is_hidden, u.name AS author_name,
              r.created_at, r.updated_at
         FROM reviews r JOIN users u ON u.id = r.user_id
        WHERE r.product_id = $1 AND r.user_id = $2`,
      [productId, userId],
    ),
  ]);

  const review = mine.rows[0];
  return {
    // Someone who already reviewed can still edit, so they stay eligible.
    eligible: bought || Boolean(review),
    review: review ? { ...toReview(review), isHidden: review.is_hidden } : null,
  };
}

export async function createReview(userId: string, slug: string, input: CreateReviewInput) {
  const productId = await getActiveProductId(slug);

  if (!(await hasBought(userId, productId))) {
    throw new AppError("Only customers who bought this coffee can review it", 403);
  }

  try {
    const { rows } = await pool.query<ReviewRow>(
      `WITH inserted AS (
         INSERT INTO reviews (product_id, user_id, rating, title, body)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *
       )
       SELECT i.id, i.rating, i.title, i.body, i.is_hidden, u.name AS author_name,
              i.created_at, i.updated_at
         FROM inserted i JOIN users u ON u.id = i.user_id`,
      [productId, userId, input.rating, input.title ?? null, input.body ?? null],
    );
    return toReview(rows[0]!);
  } catch (err) {
    // UNIQUE (product_id, user_id): this customer already reviewed this coffee.
    if ((err as { code?: string }).code === "23505") {
      throw new AppError("You have already reviewed this coffee. You can edit your review.", 409);
    }
    throw err;
  }
}

// Customers can only change their own review. Someone else's looks like a missing one (404).
export async function updateReview(userId: string, reviewId: string, input: UpdateReviewInput) {
  const sets: string[] = [];
  const params: unknown[] = [];
  const add = (value: unknown) => {
    params.push(value);
    return `$${params.length}`;
  };

  if (input.rating !== undefined) sets.push(`rating = ${add(input.rating)}`);
  if (input.title !== undefined) sets.push(`title = ${add(input.title)}`);
  if (input.body !== undefined) sets.push(`body = ${add(input.body)}`);
  sets.push("updated_at = now()");

  const idP = add(reviewId);
  const userP = add(userId);

  const { rows } = await pool.query<ReviewRow>(
    `WITH updated AS (
       UPDATE reviews SET ${sets.join(", ")}
        WHERE id = ${idP} AND user_id = ${userP}
        RETURNING *
     )
     SELECT x.id, x.rating, x.title, x.body, x.is_hidden, u.name AS author_name,
            x.created_at, x.updated_at
       FROM updated x JOIN users u ON u.id = x.user_id`,
    params,
  );
  if (!rows[0]) throw new AppError("Review not found", 404);
  return toReview(rows[0]);
}

// A customer deletes their own review. An admin can delete any.
export async function deleteReview(userId: string, isAdmin: boolean, reviewId: string) {
  const { rowCount } = isAdmin
    ? await pool.query("DELETE FROM reviews WHERE id = $1", [reviewId])
    : await pool.query("DELETE FROM reviews WHERE id = $1 AND user_id = $2", [reviewId, userId]);
  if (!rowCount) throw new AppError("Review not found", 404);
}
