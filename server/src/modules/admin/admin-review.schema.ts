import { z } from "zod";

export const adminReviewListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(15),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  // "true" = only hidden reviews, "false" = only visible ones
  hidden: z.enum(["true", "false"]).optional(),
  q: z.string().trim().max(100).optional(),
});
export type AdminReviewListQuery = z.infer<typeof adminReviewListQuerySchema>;

export const setHiddenSchema = z.object({
  isHidden: z.boolean({ error: "isHidden must be true or false" }),
});
export type SetHiddenInput = z.infer<typeof setHiddenSchema>;
