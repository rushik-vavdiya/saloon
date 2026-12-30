import mongoose from "mongoose";
import { makeSchema, contentFields } from "../../utils/crud.js";

// isActive = shown on the website. Customer reviews start hidden until approved.
const reviewSchema = makeSchema({
  name: { type: String, required: true, trim: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  review: { type: String, required: true },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", default: null },
  ...contentFields,
});

export const Review = mongoose.model("Review", reviewSchema);
