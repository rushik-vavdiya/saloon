import { Router } from "express";
import { enquiryController } from "./enquiry.controller.js";
import { createEnquirySchema, updateEnquirySchema } from "./enquiry.validation.js";
import { adminCrudRouter } from "../../middlewares/admin.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { enquiryLimiter } from "../../middlewares/rateLimit.middleware.js";

const router = Router();
router.post("/", enquiryLimiter, validate(createEnquirySchema), enquiryController.submit);
export default router;

export const adminRouter = adminCrudRouter(enquiryController, null, updateEnquirySchema);
