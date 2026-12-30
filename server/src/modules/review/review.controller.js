import { crudController } from "../../utils/crud.js";
import { reviewService } from "./review.service.js";

export const reviewController = crudController(reviewService, "Review");
