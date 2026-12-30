import { z } from "zod";
import { audienceField, idField, imageField, intField, optionalText, text, updateOf } from "../../utils/fields.js";

export const createServiceSchema = z.object({
  name: text("Service name", 80),
  category: text("Category", 40),
  audience: audienceField.optional(),
  short: optionalText(200).optional(),
  description: optionalText(2000).optional(),
  price: intField("Price", 0, 1000000),
  duration: intField("Duration", 5, 600),
  image: imageField.optional(),
  menImage: imageField.optional(),
  includes: z.array(text("Included item", 100)).max(20).optional(),
  popular: z.boolean().optional(),
  isActive: z.boolean().optional(),
  sortOrder: intField("Order", 0, 10000).optional(),
  // Staff who can perform this service (stored on each staff member)
  staffIds: z.array(idField).max(200).optional(),
});

export const updateServiceSchema = updateOf(createServiceSchema);
