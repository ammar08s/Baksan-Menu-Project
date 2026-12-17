import { Router } from "express";
import { requireCentralAdmin } from "../../middleware/require-central-admin.middleware.js";
import { createCategoryHandler, listCategoriesHandler, updateCategoryHandler, deleteCategoryHandler } from "./catalog.controller.js";
import { requireCsrf } from "../../middleware/require-csrf.middleware.js";

const catalogRouter = Router();

catalogRouter.get("/admin/catalog/categories", requireCentralAdmin, listCategoriesHandler);
catalogRouter.post("/admin/catalog/categories", requireCentralAdmin, requireCsrf, createCategoryHandler);
catalogRouter.patch("/admin/catalog/categories/:categoryId", requireCentralAdmin, requireCsrf, updateCategoryHandler);
catalogRouter.delete("/admin/catalog/categories/:categoryId", requireCentralAdmin, requireCsrf, deleteCategoryHandler);

export {catalogRouter};