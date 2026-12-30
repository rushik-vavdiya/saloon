import { crudController } from "../../utils/crud.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { serviceService } from "./service.service.js";

export const serviceController = {
  ...crudController(serviceService, "Service"),
  getBySlug: asyncHandler(async (req, res) => {
    sendResponse(res, 200, "Service", { item: await serviceService.getBySlug(req.params.slug) });
  }),
};
