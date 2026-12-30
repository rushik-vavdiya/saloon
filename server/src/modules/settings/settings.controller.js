import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendResponse } from "../../utils/sendResponse.js";
import * as settingsService from "./settings.service.js";

export const get = asyncHandler(async (req, res) => {
  sendResponse(res, 200, "Settings", { settings: settingsService.present(await settingsService.getSettings()) });
});

export const update = asyncHandler(async (req, res) => {
  const settings = await settingsService.updateSettings(req.body);
  sendResponse(res, 200, "Settings saved", { settings: settingsService.present(settings) });
});
