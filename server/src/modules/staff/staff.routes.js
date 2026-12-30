import { Router } from "express";
import { staffController } from "./staff.controller.js";
import { createStaffSchema, updateStaffSchema, scheduleSchema } from "./staff.validation.js";
import { adminCrudRouter } from "../../middlewares/admin.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";

const router = Router();
router.get("/", staffController.listPublic);
export default router;

export const adminRouter = adminCrudRouter(staffController, createStaffSchema, updateStaffSchema, (admin) => {
  admin.put("/:id/schedule", validate(scheduleSchema), staffController.updateSchedule);
});
