import { Router } from "express";
import { requireCentralAdmin } from "../../middleware/require-central-admin.middleware.js";
import { requireCsrf } from "../../middleware/require-csrf.middleware.js";
import { createBranchOwnerHandler } from "./users.controller.js";

const usersRouters = Router();

usersRouters.post("/admin/branches/:branchId/owners", requireCentralAdmin, requireCsrf, createBranchOwnerHandler)


export {usersRouters}