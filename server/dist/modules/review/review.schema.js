import { z } from "zod";
// Empty text becomes null, so the database never stores empty strings.
const optionalText = (max, label) => z
    .string()
    .trim()
    .max(max, `${label} must be at most ${max} characters`)
    .transform((v) => (v === "" ? null : v))
    .optional();
const rating = z
    .number({ error: "Rating is required" })
    .int("Rating must be a whole number")
    .min(1, "Rating must be from 1 to 5")
    .max(5, "Rating must be from 1 to 5");
export const createReviewSchema = z.object({
    rating,
    title: optionalText(120, "Title"),
    body: optionalText(2000, "Review"),
});
export const updateReviewSchema = z
    .object({
    rating: rating.optional(),
    title: optionalText(120, "Title"),
    body: optionalText(2000, "Review"),
})
    .refine((v) => v.rating !== undefined || v.title !== undefined || v.body !== undefined, {
    message: "Send at least one field to change",
});
export const reviewListQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
    sort: z.enum(["newest", "highest", "lowest"]).default("newest"),
});
export const productSlugParamsSchema = z.object({
    slug: z.string().trim().min(1).max(255),
});
export const reviewIdParamsSchema = z.object({
    id: z.string().uuid("Invalid review id"),
});
