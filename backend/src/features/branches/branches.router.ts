import { Router } from "express";
import { requireCentralAdmin } from "../../middleware/require-central-admin.middleware.js";
import { listBranchesHandler } from "./branches.controller.js";

const branchesRouter = Router()

branchesRouter.get("/admin/branches", requireCentralAdmin, listBranchesHandler)

export { branchesRouter }