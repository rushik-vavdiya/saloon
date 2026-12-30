import { Router } from "express";
import { protect, allowRoles } from "./auth.middleware.js";
import { validate } from "./validate.middleware.js";
import { ROLES } from "../config/roles.js";

// Salon owner only
export const adminOnly = [protect, allowRoles(ROLES.OWNER)];

// Standard management routes, mounted under /api/v1/admin/<resource>
export const adminCrudRouter = (controller, createSchema, updateSchema, setup) => {
  const router = Router();
  if (setup) setup(router);
  router.get("/", controller.listAll);
  router.get("/:id", controller.getOne);
  if (createSchema) router.post("/", validate(createSchema), controller.create);
  router.patch("/:id", validate(updateSchema), controller.update);
  router.delete("/:id", controller.remove);
  return router;
};
