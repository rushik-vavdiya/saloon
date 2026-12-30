import { Router } from "express";
import { galleryController } from "./gallery.controller.js";
import { createGallerySchema, updateGallerySchema } from "./gallery.validation.js";
import { adminCrudRouter } from "../../middlewares/admin.middleware.js";

const router = Router();
router.get("/", galleryController.listPublic);
export default router;

export const adminRouter = adminCrudRouter(galleryController, createGallerySchema, updateGallerySchema);
