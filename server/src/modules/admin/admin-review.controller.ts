import type { RequestHandler } from "express";
import { getValidated } from "../../middleware/validate.js";
import type { ReviewIdParams } from "../review/review.schema.js";
import type { AdminReviewListQuery, SetHiddenInput } from "./admin-review.schema.js";
import { listAdminReviews, setReviewHidden } from "./admin-review.service.js";

export const listAdminReviewsHandler: RequestHandler = async (_req, res) => {
  const query = getValidated<AdminReviewListQuery>(res, "query");
  const { items, pagination } = await listAdminReviews(query);
  res.status(200).json({ success: true, data: items, pagination });
};

export const setHiddenHandler: RequestHandler = async (_req, res) => {
  const { id } = getValidated<ReviewIdParams>(res, "params");
  const { isHidden } = getValidated<SetHiddenInput>(res);
  const review = await setReviewHidden(id, isHidden);
  res.status(200).json({ success: true, data: review });
};
