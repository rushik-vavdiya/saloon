import { z } from "zod";
import { audienceField, imageField, intField, text, updateOf } from "../../utils/fields.js";

export const createGallerySchema = z.object({
  alt: text("Caption", 120),
  category: text("Category", 40),
  image: imageField.refine((v) => v !== "", "Choose an image"),
  audience: audienceField.optional(),
  isActive: z.boolean().optional(),
  sortOrder: intField("Order", 0, 10000).optional(),
});

export const updateGallerySchema = updateOf(createGallerySchema);
