import { crudController } from "../../utils/crud.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { staffService } from "./staff.service.js";

export const staffController = {
  ...crudController(staffService, "Staff member"),
  updateSchedule: asyncHandler(async (req, res) => {
    sendResponse(res, 200, "Schedule saved", await staffService.updateSchedule(req.params.id, req.body));
  }),
};
