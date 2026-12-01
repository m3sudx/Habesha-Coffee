import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { requireRole } from "../../middleware/requireRole.js";
import { validate } from "../../middleware/validate.js";
import { reviewIdParamsSchema } from "../review/review.schema.js";
import { adminReviewListQuerySchema, setHiddenSchema } from "./admin-review.schema.js";
import { listAdminReviewsHandler, setHiddenHandler } from "./admin-review.controller.js";

const router = Router();

// Admin only: no token gives 401, a customer gives 403.
router.use(requireAuth, requireRole("admin"));

router.get("/", validate(adminReviewListQuerySchema, "query"), listAdminReviewsHandler);
router.patch(
  "/:id/hidden",
  validate(reviewIdParamsSchema, "params"),
  validate(setHiddenSchema),
  setHiddenHandler,
);
// Deleting uses the normal DELETE /api/reviews/:id, which lets admins remove any review.

export default router;
