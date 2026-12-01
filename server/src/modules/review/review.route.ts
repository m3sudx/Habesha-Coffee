import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { validate } from "../../middleware/validate.js";
import {
  createReviewSchema,
  productSlugParamsSchema,
  reviewIdParamsSchema,
  reviewListQuerySchema,
  updateReviewSchema,
} from "./review.schema.js";
import {
  createReviewHandler,
  deleteReviewHandler,
  listReviewsHandler,
  myReviewHandler,
  updateReviewHandler,
} from "./review.controller.js";

// Mounted at /products: /products/:slug/reviews ...
export const productReviewRouter = Router();

productReviewRouter.get(
  "/:slug/reviews",
  validate(productSlugParamsSchema, "params"),
  validate(reviewListQuerySchema, "query"),
  listReviewsHandler,
);
productReviewRouter.get(
  "/:slug/reviews/me",
  requireAuth,
  validate(productSlugParamsSchema, "params"),
  myReviewHandler,
);
productReviewRouter.post(
  "/:slug/reviews",
  requireAuth,
  validate(productSlugParamsSchema, "params"),
  validate(createReviewSchema),
  createReviewHandler,
);

// Mounted at /reviews: change or remove a review by its id.
export const reviewRouter = Router();

reviewRouter.patch(
  "/:id",
  requireAuth,
  validate(reviewIdParamsSchema, "params"),
  validate(updateReviewSchema),
  updateReviewHandler,
);
reviewRouter.delete("/:id", requireAuth, validate(reviewIdParamsSchema, "params"), deleteReviewHandler);
