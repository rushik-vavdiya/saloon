import mongoose from "mongoose";
import { makeSchema } from "../../utils/crud.js";

export const ENQUIRY_STATUSES = ["new", "read", "resolved"];

const enquirySchema = makeSchema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, default: "" },
  message: { type: String, required: true },
  status: { type: String, enum: ENQUIRY_STATUSES, default: "new", index: true },
});

export const Enquiry = mongoose.model("Enquiry", enquirySchema);
