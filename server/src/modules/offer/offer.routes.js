import { Router } from "express";
import { offerController } from "./offer.controller.js";
import { createOfferSchema, updateOfferSchema } from "./offer.validation.js";
import { adminCrudRouter } from "../../middlewares/admin.middleware.js";

const router = Router();
router.get("/", offerController.listPublic);
export default router;

export const adminRouter = adminCrudRouter(offerController, createOfferSchema, updateOfferSchema);
