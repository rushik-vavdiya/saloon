import { Router } from "express";
import * as catalog from "./catalog.controller.js";

const router = Router();
router.get("/", catalog.get);
export default router;
