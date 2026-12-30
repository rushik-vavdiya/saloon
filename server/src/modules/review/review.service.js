import { crudService } from "../../utils/crud.js";
import { Review } from "./review.model.js";

export const reviewService = crudService(Review, "Review", { sort: { createdAt: -1 } });
