import { Router } from "express";
import * as settings from "./settings.controller.js";
import { updateSettingsSchema } from "./settings.validation.js";
import { validate } from "../../middlewares/validate.middleware.js";

const router = Router();
router.get("/", settings.get);
export default router;

export const adminRouter = Router();
adminRouter.get("/", settings.get);
adminRouter.patch("/", validate(updateSettingsSchema), settings.update);
