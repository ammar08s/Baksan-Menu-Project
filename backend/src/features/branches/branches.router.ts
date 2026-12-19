import { Router } from "express";
import { requireCentralAdmin } from "../../middleware/require-central-admin.middleware.js";
import { createBranchHandler, deactivateBranchHandler, listBranchesHandler } from "./branches.controller.js";
import { requireCsrf } from "../../middleware/require-csrf.middleware.js";

const branchesRouter = Router()

branchesRouter.get("/admin/branches", requireCentralAdmin, listBranchesHandler)
branchesRouter.post("/admin/branches", requireCentralAdmin, requireCsrf, createBranchHandler)
branchesRouter.post("/admin/branches/:branchId/deactivate", requireCentralAdmin, requireCsrf, deactivateBranchHandler)

export { branchesRouter }