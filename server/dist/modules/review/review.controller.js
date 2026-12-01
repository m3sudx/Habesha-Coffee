import { getValidated } from "../../middleware/validate.js";
import { createReview, deleteReview, getMyReviewStatus, listProductReviews, updateReview, } from "./review.service.js";
export const listReviewsHandler = async (_req, res) => {
    const { slug } = getValidated(res, "params");
    const query = getValidated(res, "query");
    const { summary, reviews, pagination } = await listProductReviews(slug, query);
    res.status(200).json({ success: true, data: { summary, reviews }, pagination });
};
export const myReviewHandler = async (req, res) => {
    const { slug } = getValidated(res, "params");
    const data = await getMyReviewStatus(req.user.id, slug);
    res.status(200).json({ success: true, data });
};
export const createReviewHandler = async (req, res) => {
    const { slug } = getValidated(res, "params");
    const input = getValidated(res);
    const review = await createReview(req.user.id, slug, input);
    res.status(201).json({ success: true, data: review });
};
export const updateReviewHandler = async (req, res) => {
    const { id } = getValidated(res, "params");
    const input = getValidated(res);
    const review = await updateReview(req.user.id, id, input);
    res.status(200).json({ success: true, data: review });
};
export const deleteReviewHandler = async (req, res) => {
    const { id } = getValidated(res, "params");
    await deleteReview(req.user.id, req.user.role === "admin", id);
    res.status(200).json({ success: true, data: null });
};
