import { Router } from "express";
import { requireBranchOwner } from "../../middleware/require-branch-owner-middleware.js";
import { requireCsrf } from "../../middleware/require-csrf.middleware.js";
import { getBranchOwnerMenuHandler, updateBranchOwnerProductHandler } from "./branch-owner-menu.controller.js";

const branchOwnerMenuRouter = Router();

branchOwnerMenuRouter.get("/owner/menu", requireBranchOwner, getBranchOwnerMenuHandler);
branchOwnerMenuRouter.put("/owner/menu/products/:productId", requireBranchOwner, requireCsrf, updateBranchOwnerProductHandler);

export { branchOwnerMenuRouter };