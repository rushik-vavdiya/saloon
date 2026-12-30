import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendResponse } from "../../utils/sendResponse.js";
import * as adminService from "./admin.service.js";
import { getDashboard } from "./dashboard.service.js";
import { uploadSiteImage } from "../../config/cloudinary.js";
import { ApiError } from "../../utils/ApiError.js";

export const dashboard = asyncHandler(async (req, res) => {
  sendResponse(res, 200, "Dashboard", await getDashboard());
});

export const upload = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "Please choose an image");
  try {
    sendResponse(res, 201, "Image uploaded", { url: await uploadSiteImage(req.file.buffer) });
  } catch (error) {
    console.error("Image upload failed:", error.message);
    throw new ApiError(502, "Image upload failed. Try again or paste an image link.");
  }
});

export const getStats = asyncHandler(async (req, res) => {
  sendResponse(res, 200, "Stats", await adminService.getStats());
});

export const listUsers = asyncHandler(async (req, res) => {
  sendResponse(res, 200, "Users", await adminService.listUsers(req.query));
});

export const updateRole = asyncHandler(async (req, res) => {
  const user = await adminService.updateRole(req.user._id, req.params.id, req.body.role);
  sendResponse(res, 200, "Role updated", { user });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const user = await adminService.updateStatus(req.user._id, req.params.id, req.body.isActive);
  sendResponse(res, 200, user.isActive ? "User unblocked" : "User blocked", { user });
});
