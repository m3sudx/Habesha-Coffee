import { getValidated } from "../../middleware/validate.js";
import { listAdminReviews, setReviewHidden } from "./admin-review.service.js";
export const listAdminReviewsHandler = async (_req, res) => {
    const query = getValidated(res, "query");
    const { items, pagination } = await listAdminReviews(query);
    res.status(200).json({ success: true, data: items, pagination });
};
export const setHiddenHandler = async (_req, res) => {
    const { id } = getValidated(res, "params");
    const { isHidden } = getValidated(res);
    const review = await setReviewHidden(id, isHidden);
    res.status(200).json({ success: true, data: review });
};
