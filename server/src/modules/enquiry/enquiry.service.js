import { crudService } from "../../utils/crud.js";
import { Enquiry } from "./enquiry.model.js";

export const enquiryService = crudService(Enquiry, "Enquiry", { sort: { createdAt: -1 } });
