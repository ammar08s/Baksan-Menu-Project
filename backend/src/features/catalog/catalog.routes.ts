import { Router } from "express";
import { requireCentralAdmin } from "../../middleware/require-central-admin.middleware.js";
import { 
    createCategoryHandler, listCategoriesHandler, updateCategoryHandler, deleteCategoryHandler,
    listProductsHandler, createProductHandler, updateProductHandler, archiveProductHandler, restoreProductHandler } from "./catalog.controller.js";
import { requireCsrf } from "../../middleware/require-csrf.middleware.js";
import { parseProductImageUpload } from "../../middleware/product-image-upload.middleware.js";

const catalogRouter = Router();

//====Category====
catalogRouter.get("/admin/catalog/categories", requireCentralAdmin, listCategoriesHandler);
catalogRouter.post("/admin/catalog/categories", requireCentralAdmin, requireCsrf, createCategoryHandler);
catalogRouter.patch("/admin/catalog/categories/:categoryId", requireCentralAdmin, requireCsrf, updateCategoryHandler);
catalogRouter.delete("/admin/catalog/categories/:categoryId", requireCentralAdmin, requireCsrf, deleteCategoryHandler);

//====Product====
catalogRouter.get("/admin/catalog/products", requireCentralAdmin, listProductsHandler);
catalogRouter.post("/admin/catalog/products", requireCentralAdmin, requireCsrf, parseProductImageUpload, createProductHandler)
catalogRouter.patch("/admin/catalog/products/:productId", requireCentralAdmin, requireCsrf, parseProductImageUpload, updateProductHandler)
catalogRouter.post("/admin/catalog/products/:productId/archive", requireCentralAdmin, requireCsrf, archiveProductHandler);
catalogRouter.post("/admin/catalog/products/:productId/restore", requireCentralAdmin, requireCsrf, restoreProductHandler);

export {catalogRouter};