import { z } from "zod";
import { emailField, nameField, phoneField } from "../auth/auth.validation.js";
import { dateField, idField, intField, optionalText, timeField, updateOf } from "../../utils/fields.js";
import { BOOKING_STATUSES, PAYMENT_METHODS } from "./booking.model.js";

const optionalId = z.union([z.literal(""), idField]).optional();

const slot = {
  date: dateField,
  time: timeField,
  staffId: optionalId, // empty = any available expert
};

export const createBookingSchema = z.object({
  ...slot,
  serviceIds: z.array(idField).min(1, "Choose at least one service").max(5, "Choose up to 5 services"),
  offerId: optionalId,
  customerName: nameField,
  customerPhone: phoneField,
  notes: optionalText(500).optional(),
});

export const adminBookingSchema = createBookingSchema.extend({
  customerEmail: z.union([z.literal(""), emailField]).optional(),
  adminNotes: optionalText(500).optional(),
});

export const rescheduleSchema = z.object(slot);

export const cancelSchema = z.object({ reason: optionalText(200).optional() });

export const updateBookingSchema = updateOf(
  z.object({
    status: z.enum(BOOKING_STATUSES),
    cancelReason: optionalText(200),
    adminNotes: optionalText(500),
    isPaid: z.boolean(),
    paymentMethod: z.enum(PAYMENT_METHODS),
    total: intField("Total", 0, 1000000),
  })
);
