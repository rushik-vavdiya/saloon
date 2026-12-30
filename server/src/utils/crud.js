import mongoose from "mongoose";
import { ApiError } from "./ApiError.js";
import { asyncHandler } from "./asyncHandler.js";
import { sendResponse } from "./sendResponse.js";
import { AUDIENCES } from "./fields.js";

// Shared building blocks so each content module only describes what is different.

export const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const queryText = (value) => (typeof value === "string" ? value.trim().slice(0, 60) : "");

export const toJSON = {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
};

export const makeSchema = (fields) => new mongoose.Schema(fields, { timestamps: true, toJSON });

// Fields every piece of website content has
export const contentFields = {
  audience: { type: String, enum: AUDIENCES, default: "both" },
  isActive: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
};

export const daySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true, min: 0, max: 6 },
    isOpen: { type: Boolean, default: true },
    start: { type: String, default: "10:00" },
    end: { type: String, default: "20:00" },
    breakStart: { type: String, default: "" },
    breakEnd: { type: String, default: "" },
  },
  { _id: false }
);

export const defaultWeek = () =>
  [0, 1, 2, 3, 4, 5, 6].map((day) => ({
    day,
    isOpen: true,
    start: day === 0 ? "11:00" : "10:00",
    end: day === 0 ? "18:00" : "20:00",
    breakStart: "",
    breakEnd: "",
  }));

export const crudService = (Model, label, hooks = {}) => {
  const sort = hooks.sort || { sortOrder: 1, createdAt: 1 };

  const getOne = async (id) => {
    const item = await Model.findById(id);
    if (!item) throw new ApiError(404, `${label} not found`);
    return item;
  };

  return {
    listPublic: () => Model.find({ isActive: true, ...(hooks.publicFilter?.() || {}) }).sort(sort),
    listAll: () => Model.find().sort(sort),
    getOne,
    create: async (data) => {
      const clean = hooks.beforeSave ? await hooks.beforeSave({ ...data }, null) : { ...data };
      if (clean.sortOrder === undefined && Model.schema.path("sortOrder")) {
        const last = await Model.findOne().sort({ sortOrder: -1 }).select("sortOrder");
        clean.sortOrder = (last?.sortOrder ?? 0) + 1;
      }
      return Model.create(clean);
    },
    update: async (id, data) => {
      const item = await getOne(id);
      const clean = hooks.beforeSave ? await hooks.beforeSave({ ...data }, item) : data;
      item.set(clean);
      await item.save();
      return item;
    },
    remove: async (id) => {
      const item = await getOne(id);
      if (hooks.beforeRemove) await hooks.beforeRemove(item);
      await item.deleteOne();
      if (hooks.afterRemove) await hooks.afterRemove(item);
    },
  };
};

export const crudController = (service, label) => ({
  listPublic: asyncHandler(async (req, res) => {
    sendResponse(res, 200, `${label} list`, { items: await service.listPublic() });
  }),
  listAll: asyncHandler(async (req, res) => {
    sendResponse(res, 200, `${label} list`, { items: await service.listAll() });
  }),
  getOne: asyncHandler(async (req, res) => {
    sendResponse(res, 200, label, { item: await service.getOne(req.params.id) });
  }),
  create: asyncHandler(async (req, res) => {
    sendResponse(res, 201, `${label} created`, { item: await service.create(req.body) });
  }),
  update: asyncHandler(async (req, res) => {
    sendResponse(res, 200, `${label} updated`, { item: await service.update(req.params.id, req.body) });
  }),
  remove: asyncHandler(async (req, res) => {
    await service.remove(req.params.id);
    sendResponse(res, 200, `${label} deleted`);
  }),
});
