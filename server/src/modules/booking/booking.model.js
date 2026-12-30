import mongoose from "mongoose";
import { makeSchema } from "../../utils/crud.js";

export const BOOKING_STATUSES = ["pending", "confirmed", "completed", "cancelled", "no_show"];
export const ACTIVE_STATUSES = ["pending", "confirmed"];
export const PAYMENT_METHODS = ["", "cash", "upi", "card"];

const { ObjectId } = mongoose.Schema.Types;

// Names and prices are copied in, so later menu edits never change past bookings.
const itemSchema = new mongoose.Schema(
  {
    service: { type: ObjectId, ref: "Service" },
    name: String,
    price: Number,
    duration: Number,
  },
  { _id: false }
);

const bookingSchema = makeSchema({
  code: { type: String, required: true, unique: true },
  customer: { type: ObjectId, ref: "User", default: null, index: true },
  customerName: { type: String, required: true },
  customerPhone: { type: String, required: true },
  customerEmail: { type: String, default: "" },

  items: { type: [itemSchema], required: true },
  staff: { type: ObjectId, ref: "Staff", required: true },
  staffName: { type: String, required: true },

  date: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  startMin: { type: Number, required: true },
  endMin: { type: Number, required: true },
  duration: { type: Number, required: true },

  subtotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  offer: { type: ObjectId, ref: "Offer", default: null },
  offerTitle: { type: String, default: "" },

  status: { type: String, enum: BOOKING_STATUSES, default: "pending", index: true },
  source: { type: String, enum: ["online", "admin"], default: "online" },
  notes: { type: String, default: "" },
  adminNotes: { type: String, default: "" },
  cancelReason: { type: String, default: "" },
  cancelledBy: { type: String, enum: ["", "customer", "admin"], default: "" },

  isPaid: { type: Boolean, default: false },
  paymentMethod: { type: String, enum: PAYMENT_METHODS, default: "" },
  reviewed: { type: Boolean, default: false },
});

bookingSchema.index({ date: 1, staff: 1, startMin: 1 });

export const Booking = mongoose.model("Booking", bookingSchema);

// Short-lived lock per day, so two people cannot take the same slot at once.
const lockSchema = new mongoose.Schema({ _id: String, owner: String, expiresAt: Date });
lockSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const BookingLock = mongoose.model("BookingLock", lockSchema);
