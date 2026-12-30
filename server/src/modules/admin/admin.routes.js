import { Router } from "express";
import { z } from "zod";
import * as admin from "./admin.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { adminOnly } from "../../middlewares/admin.middleware.js";
import { uploadSiteFile } from "../../middlewares/upload.middleware.js";
import { ROLE_LIST } from "../../config/roles.js";
import { adminRouter as bookingRoutes } from "../booking/booking.routes.js";
import { adminRouter as serviceRoutes } from "../service/service.routes.js";
import { adminRouter as staffRoutes } from "../staff/staff.routes.js";
import { adminRouter as offerRoutes } from "../offer/offer.routes.js";
import { adminRouter as galleryRoutes } from "../gallery/gallery.routes.js";
import { adminRouter as reviewRoutes } from "../review/review.routes.js";
import { adminRouter as enquiryRoutes } from "../enquiry/enquiry.routes.js";
import { adminRouter as settingsRoutes } from "../settings/settings.routes.js";

const router = Router();

router.use(adminOnly); // salon owners only

router.get("/dashboard", admin.dashboard);
router.post("/upload", uploadSiteFile, admin.upload);

router.get("/stats", admin.getStats);
router.get("/users", admin.listUsers);
router.patch("/users/:id/role", validate(z.object({ role: z.enum(ROLE_LIST) })), admin.updateRole);
router.patch("/users/:id/status", validate(z.object({ isActive: z.boolean() })), admin.updateStatus);

router.use("/bookings", bookingRoutes);
router.use("/services", serviceRoutes);
router.use("/staff", staffRoutes);
router.use("/offers", offerRoutes);
router.use("/gallery", galleryRoutes);
router.use("/reviews", reviewRoutes);
router.use("/enquiries", enquiryRoutes);
router.use("/settings", settingsRoutes);

export default router;
