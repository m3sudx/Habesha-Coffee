import type { RequestHandler } from "express";
import { getValidated } from "../../middleware/validate.js";
import type {
  CreateReviewInput,
  ProductSlugParams,
  ReviewIdParams,
  ReviewListQuery,
  UpdateReviewInput,
} from "./review.schema.js";
import {
  createReview,
  deleteReview,
  getMyReviewStatus,
  listProductReviews,
  updateReview,
} from "./review.service.js";

export const listReviewsHandler: RequestHandler = async (_req, res) => {
  const { slug } = getValidated<ProductSlugParams>(res, "params");
  const query = getValidated<ReviewListQuery>(res, "query");
  const { summary, reviews, pagination } = await listProductReviews(slug, query);
  res.status(200).json({ success: true, data: { summary, reviews }, pagination });
};

export const myReviewHandler: RequestHandler = async (req, res) => {
  const { slug } = getValidated<ProductSlugParams>(res, "params");
  const data = await getMyReviewStatus(req.user!.id, slug);
  res.status(200).json({ success: true, data });
};

export const createReviewHandler: RequestHandler = async (req, res) => {
  const { slug } = getValidated<ProductSlugParams>(res, "params");
  const input = getValidated<CreateReviewInput>(res);
  const review = await createReview(req.user!.id, slug, input);
  res.status(201).json({ success: true, data: review });
};

export const updateReviewHandler: RequestHandler = async (req, res) => {
  const { id } = getValidated<ReviewIdParams>(res, "params");
  const input = getValidated<UpdateReviewInput>(res);
  const review = await updateReview(req.user!.id, id, input);
  res.status(200).json({ success: true, data: review });
};

export const deleteReviewHandler: RequestHandler = async (req, res) => {
  const { id } = getValidated<ReviewIdParams>(res, "params");
  await deleteReview(req.user!.id, req.user!.role === "admin", id);
  res.status(200).json({ success: true, data: null });
};
