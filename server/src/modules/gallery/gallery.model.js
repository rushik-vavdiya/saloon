import mongoose from "mongoose";
import { makeSchema, contentFields } from "../../utils/crud.js";

const gallerySchema = makeSchema({
  alt: { type: String, required: true, trim: true }, // caption
  category: { type: String, required: true, trim: true },
  image: { type: String, required: true },
  ...contentFields,
});

export const GalleryItem = mongoose.model("GalleryItem", gallerySchema);
