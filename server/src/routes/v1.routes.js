import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes.js";
import userRoutes from "../modules/user/user.routes.js";
import adminRoutes from "../modules/admin/admin.routes.js";
import catalogRoutes from "../modules/catalog/catalog.routes.js";
import settingsRoutes from "../modules/settings/settings.routes.js";
import serviceRoutes from "../modules/service/service.routes.js";
import staffRoutes from "../modules/staff/staff.routes.js";
import offerRoutes from "../modules/offer/offer.routes.js";
import galleryRoutes from "../modules/gallery/gallery.routes.js";
import reviewRoutes from "../modules/review/review.routes.js";
import enquiryRoutes from "../modules/enquiry/enquiry.routes.js";
import bookingRoutes from "../modules/booking/booking.routes.js";
// new-module: imports (npm run new-module adds lines above this)

const router = Router();

router.get("/health", (req, res) => res.json({ success: true, message: "OK" }));

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/admin", adminRoutes);
router.use("/catalog", catalogRoutes);
router.use("/settings", settingsRoutes);
router.use("/services", serviceRoutes);
router.use("/staff", staffRoutes);
router.use("/offers", offerRoutes);
router.use("/gallery", galleryRoutes);
router.use("/reviews", reviewRoutes);
router.use("/enquiries", enquiryRoutes);
router.use("/bookings", bookingRoutes);
// new-module: routes (npm run new-module adds lines above this)

export default router;
