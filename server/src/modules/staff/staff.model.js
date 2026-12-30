import mongoose from "mongoose";
import { makeSchema, contentFields, daySchema, defaultWeek } from "../../utils/crud.js";

const leaveSchema = new mongoose.Schema(
  {
    from: { type: String, required: true },
    to: { type: String, required: true },
    reason: { type: String, default: "" },
  },
  { _id: false }
);

// Staff are managed by the owner. They do not have their own login.
const staffSchema = makeSchema({
  name: { type: String, required: true, trim: true },
  role: { type: String, required: true, trim: true }, // job title
  specialisation: { type: String, default: "" },
  experience: { type: String, default: "" },
  intro: { type: String, default: "" },
  image: { type: String, default: "" },
  phone: { type: String, default: "" },
  email: { type: String, default: "" },
  services: [{ type: mongoose.Schema.Types.ObjectId, ref: "Service" }],
  isBookable: { type: Boolean, default: true },
  schedule: { type: [daySchema], default: defaultWeek },
  leaves: { type: [leaveSchema], default: [] },
  ...contentFields,
});

export const Staff = mongoose.model("Staff", staffSchema, "staff");
