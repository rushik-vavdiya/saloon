import mongoose from "mongoose";
import { makeSchema, contentFields } from "../../utils/crud.js";

export const DISCOUNT_TYPES = ["none", "percent", "flat"];

const offerSchema = makeSchema({
  title: { type: String, required: true, trim: true },
  label: { type: String, default: "" },
  detail: { type: String, default: "" },
  priceNote: { type: String, default: "" },
  cta: { type: String, default: "Book now" },
  image: { type: String, default: "" },
  menImage: { type: String, default: "" },
  discountType: { type: String, enum: DISCOUNT_TYPES, default: "none" },
  discountValue: { type: Number, default: 0 },
  services: [{ type: mongoose.Schema.Types.ObjectId, ref: "Service" }], // empty = every service
  validDays: { type: [Number], default: [] }, // empty = every day
  validUntil: { type: String, default: "" }, // empty = no end date
  firstVisitOnly: { type: Boolean, default: false },
  ...contentFields,
});

export const Offer = mongoose.model("Offer", offerSchema);
