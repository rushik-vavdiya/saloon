import { Router } from "express";
import { serviceController } from "./service.controller.js";
import { createServiceSchema, updateServiceSchema } from "./service.validation.js";
import { adminCrudRouter } from "../../middlewares/admin.middleware.js";

const router = Router();
router.get("/", serviceController.listPublic);
router.get("/:slug", serviceController.getBySlug);
export default router;

export const adminRouter = adminCrudRouter(serviceController, createServiceSchema, updateServiceSchema);
