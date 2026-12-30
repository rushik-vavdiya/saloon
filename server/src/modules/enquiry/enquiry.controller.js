import { crudController } from "../../utils/crud.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { enquiryService } from "./enquiry.service.js";

export const enquiryController = {
  ...crudController(enquiryService, "Enquiry"),
  submit: asyncHandler(async (req, res) => {
    await enquiryService.create(req.body);
    sendResponse(res, 201, "Thank you. We received your message.");
  }),
};
