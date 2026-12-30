import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { getCatalog } from "./catalog.service.js";

export const get = asyncHandler(async (req, res) => {
  sendResponse(res, 200, "Catalog", await getCatalog());
});
