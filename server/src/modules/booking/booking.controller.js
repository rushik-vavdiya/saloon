import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendResponse } from "../../utils/sendResponse.js";
import * as bookingService from "./booking.service.js";

const handle = (message, work, status = 200) =>
  asyncHandler(async (req, res) => sendResponse(res, status, message, (await work(req)) ?? null));

// Customer
export const availability = handle("Availability", (req) =>
  bookingService.getAvailability({ ...req.query, bookingId: undefined })
);
export const rescheduleAvailability = handle("Availability", (req) =>
  bookingService.getAvailability({ ...req.query, bookingId: req.params.id }, { customer: req.user._id })
);
export const create = handle("Booking received", async (req) => ({ item: await bookingService.createForCustomer(req.user, req.body) }), 201);
export const listMine = handle("My bookings", async (req) => ({ items: await bookingService.listMine(req.user) }));
export const cancelMine = handle("Booking cancelled", async (req) => ({
  item: await bookingService.cancelMine(req.user, req.params.id, req.body.reason),
}));
export const rescheduleMine = handle("Booking rescheduled", async (req) => ({
  item: await bookingService.rescheduleMine(req.user, req.params.id, req.body),
}));
export const reviewMine = handle("Thanks for your review. It will appear once approved.", (req) =>
  bookingService.reviewMine(req.user, req.params.id, req.body), 201
);

// Admin
export const adminAvailability = handle("Availability", (req) => bookingService.getAvailability(req.query, { isAdmin: true }));
export const adminDay = handle("Day schedule", (req) => bookingService.getDay(req.query.date));
export const adminList = handle("Bookings", (req) => bookingService.listAll(req.query));
export const adminGet = handle("Booking", async (req) => ({ item: await bookingService.getOne(req.params.id) }));
export const adminCreate = handle("Booking created", async (req) => ({ item: await bookingService.createForAdmin(req.body) }), 201);
export const adminUpdate = handle("Booking updated", async (req) => ({ item: await bookingService.update(req.params.id, req.body) }));
export const adminReschedule = handle("Booking rescheduled", async (req) => ({
  item: await bookingService.rescheduleAny(req.params.id, req.body),
}));
export const adminRemove = handle("Booking deleted", (req) => bookingService.remove(req.params.id));
