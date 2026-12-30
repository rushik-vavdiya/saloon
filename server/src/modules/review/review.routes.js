import { Router } from "express";
import { reviewController } from "./review.controller.js";
import { createReviewSchema, updateReviewSchema } from "./review.validation.js";
import { adminCrudRouter } from "../../middlewares/admin.middleware.js";

const router = Router();
router.get("/", reviewController.listPublic);
export default router;

export const adminRouter = adminCrudRouter(reviewController, createReviewSchema, updateReviewSchema);
