import { z } from "zod";
import { audienceField, intField, text, updateOf } from "../../utils/fields.js";

export const createReviewSchema = z.object({
  name: text("Name", 60),
  rating: intField("Rating", 1, 5),
  review: text("Review", 500),
  audience: audienceField.optional(),
  isActive: z.boolean().optional(),
  sortOrder: intField("Order", 0, 10000).optional(),
});

export const updateReviewSchema = updateOf(createReviewSchema);

export const customerReviewSchema = z.object({
  rating: intField("Rating", 1, 5),
  review: text("Review", 500),
});
