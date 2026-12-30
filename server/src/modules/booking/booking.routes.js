import { Router } from "express";
import * as booking from "./booking.controller.js";
import * as schema from "./booking.validation.js";
import { customerReviewSchema } from "../review/review.validation.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { protect } from "../../middlewares/auth.middleware.js";

const router = Router();
router.get("/availability", booking.availability);
router.use(protect);
router.post("/", validate(schema.createBookingSchema), booking.create);
router.get("/mine", booking.listMine);
router.get("/:id/availability", booking.rescheduleAvailability);
router.patch("/:id/cancel", validate(schema.cancelSchema), booking.cancelMine);
router.patch("/:id/reschedule", validate(schema.rescheduleSchema), booking.rescheduleMine);
router.post("/:id/review", validate(customerReviewSchema), booking.reviewMine);
export default router;

export const adminRouter = Router();
adminRouter.get("/", booking.adminList);
adminRouter.get("/availability", booking.adminAvailability);
adminRouter.get("/day", booking.adminDay);
adminRouter.post("/", validate(schema.adminBookingSchema), booking.adminCreate);
adminRouter.get("/:id", booking.adminGet);
adminRouter.patch("/:id", validate(schema.updateBookingSchema), booking.adminUpdate);
adminRouter.patch("/:id/reschedule", validate(schema.rescheduleSchema), booking.adminReschedule);
adminRouter.delete("/:id", booking.adminRemove);
