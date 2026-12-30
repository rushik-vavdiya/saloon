import { z } from "zod";
import { emailField, nameField, phoneField } from "../auth/auth.validation.js";
import { text } from "../../utils/fields.js";
import { ENQUIRY_STATUSES } from "./enquiry.model.js";

export const createEnquirySchema = z.object({
  name: nameField,
  email: emailField,
  phone: z.union([z.literal(""), phoneField]).optional(),
  message: text("Message", 2000),
});

export const updateEnquirySchema = z.object({ status: z.enum(ENQUIRY_STATUSES) });
