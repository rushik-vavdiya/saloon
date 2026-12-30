import { crudController } from "../../utils/crud.js";
import { offerService } from "./offer.service.js";

export const offerController = crudController(offerService, "Offer");
