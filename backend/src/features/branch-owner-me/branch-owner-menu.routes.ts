import { Router } from "express";
import { requireCentralAdmin } from "../../middleware/require-central-admin.middleware.js";
import { requireBranchOwner } from "../../middleware/require-branch-owner-middleware.js";
import { requireCsrf } from "../../middleware/require-csrf.middleware.js";
import { getAdminBranchMenuHandler, getBranchOwnerMenuHandler, updateAdminBranchProductHandler, updateBranchOwnerProductHandler } from "./branch-owner-menu.controller.js";

const branchOwnerMenuRouter = Router();

branchOwnerMenuRouter.get("/admin/branches/:branchId/menu/products", requireCentralAdmin, getAdminBranchMenuHandler);
branchOwnerMenuRouter.put("/admin/branches/:branchId/menu/products/:productId", requireCentralAdmin, requireCsrf, updateAdminBranchProductHandler);

branchOwnerMenuRouter.get("/owner/menu", requireBranchOwner, getBranchOwnerMenuHandler);
branchOwnerMenuRouter.put("/owner/menu/products/:productId", requireBranchOwner, requireCsrf, updateBranchOwnerProductHandler);

export { branchOwnerMenuRouter };