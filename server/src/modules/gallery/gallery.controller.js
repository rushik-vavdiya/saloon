import { crudController } from "../../utils/crud.js";
import { galleryService } from "./gallery.service.js";

export const galleryController = crudController(galleryService, "Photo");
