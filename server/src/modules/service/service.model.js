import mongoose from "mongoose";
import { makeSchema, contentFields } from "../../utils/crud.js";

const serviceSchema = makeSchema({
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  short: { type: String, default: "" },
  description: { type: String, default: "" },
  price: { type: Number, required: true, min: 0 }, // INR
  duration: { type: Number, required: true, min: 5 }, // minutes
  image: { type: String, default: "" },
  menImage: { type: String, default: "" },
  includes: { type: [String], default: [] },
  popular: { type: Boolean, default: false },
  ...contentFields,
});

export const Service = mongoose.model("Service", serviceSchema);
