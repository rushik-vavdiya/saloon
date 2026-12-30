import { z } from "zod";
import { audienceField, dateField, idField, imageField, intField, optionalText, text, updateOf } from "../../utils/fields.js";
import { DISCOUNT_TYPES } from "./offer.model.js";

export const createOfferSchema = z.object({
  title: text("Title", 80),
  label: optionalText(40).optional(),
  detail: optionalText(400).optional(),
  priceNote: optionalText(40).optional(),
  cta: optionalText(30).optional(),
  image: imageField.optional(),
  menImage: imageField.optional(),
  audience: audienceField.optional(),
  discountType: z.enum(DISCOUNT_TYPES).optional(),
  discountValue: intField("Discount", 0, 1000000).optional(),
  services: z.array(idField).max(300).optional(),
  validDays: z.array(intField("Day", 0, 6)).max(7).optional(),
  validUntil: z.union([z.literal(""), dateField]).optional(),
  firstVisitOnly: z.boolean().optional(),
  isActive: z.boolean().optional(),
  sortOrder: intField("Order", 0, 10000).optional(),
});

export const updateOfferSchema = updateOf(createOfferSchema);
