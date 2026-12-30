import { crudService } from "../../utils/crud.js";
import { GalleryItem } from "./gallery.model.js";

export const galleryService = crudService(GalleryItem, "Photo");
