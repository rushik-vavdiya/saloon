import { z } from "zod";
import { emailField, phoneField } from "../auth/auth.validation.js";
import { audienceField, dateField, idField, imageField, intField, optionalText, text, updateOf, weekField } from "../../utils/fields.js";

export const createStaffSchema = z.object({
  name: text("Name", 60),
  role: text("Job title", 80),
  specialisation: optionalText(120).optional(),
  experience: optionalText(40).optional(),
  intro: optionalText(400).optional(),
  image: imageField.optional(),
  phone: z.union([z.literal(""), phoneField]).optional(),
  email: z.union([z.literal(""), emailField]).optional(),
  audience: audienceField.optional(),
  services: z.array(idField).max(300).optional(),
  isBookable: z.boolean().optional(),
  isActive: z.boolean().optional(),
  sortOrder: intField("Order", 0, 10000).optional(),
});

export const updateStaffSchema = updateOf(createStaffSchema);

export const scheduleSchema = z.object({
  schedule: weekField,
  leaves: z
    .array(
      z
        .object({ from: dateField, to: dateField, reason: optionalText(100).default("") })
        .refine((l) => l.to >= l.from, "Leave must end on or after its start date")
    )
    .max(100),
});
