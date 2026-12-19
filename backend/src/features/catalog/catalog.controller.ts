import type { RequestHandler } from "express";
import { storeProductImage } from "../helpers/storeProductImage.js";
import { 
  createCategory, deleteCategory, listCategories, updateCategory,
  listProducts, createProduct,
  updateProduct,
  oldProductImageKey,
  archiveProduct,
  restoreProduct,
 } from "./catalog.service.js";
import { removeProductImage } from "../helpers/removeProductImage.js";
import { getProductImageUrl } from "../helpers/getProductImageUrl.js";

//====Category====
type UpdateCategoryBody = {
  name?: unknown;
  sortOrder?: unknown;
};

type UpdateCategoryInput = {
  name?: string;
  sortOrder?: number;
};

export const listCategoriesHandler: RequestHandler = async (req, res) => {
  const categories = await listCategories();
  return res.status(200).json({ categories });
};

export const createCategoryHandler: RequestHandler = async (req, res) => {
  const body = req.body;
  if (!body)
    return res.status(400).json({ error: "Category name and sort order are required." });
  if (
    !body.name || typeof body.name !== "string" || body.name.trim().length === 0 ||
    typeof body.sortOrder !== "number" ||
    !Number.isSafeInteger(body.sortOrder) ||
    body.sortOrder < -2147483648 ||
    body.sortOrder > 2147483647
  ) {
    return res.status(400).json({ error: "Invalid Inputs." });
  }

  const categoryName = body.name.trim();
  const categorySortOrder = body.sortOrder;
  const categoryResult = await createCategory(categoryName, categorySortOrder);

  return res.status(201).json({ category: categoryResult });
};

export const updateCategoryHandler: RequestHandler = async (req, res) => {
  const categoryId = Number(req.params.categoryId);
  if (!Number.isSafeInteger(categoryId) || categoryId <= 0)
    return res.status(400).json({ error: "Invalid Category ID." });

  const body = req.body as UpdateCategoryBody | undefined;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "Invalid category update body." });
  }

  const updateInput: UpdateCategoryInput = {};

  if (Object.hasOwn(body, "name")) {
    if (typeof body.name !== "string" || body.name.trim().length === 0) {
      return res.status(400).json({ error: "Name must be a non-empty string." });
    }
    updateInput.name = body.name.trim();
  }

  if (Object.hasOwn(body, "sortOrder")) {
    if (
      typeof body.sortOrder !== "number" ||
      !Number.isSafeInteger(body.sortOrder) ||
      body.sortOrder < -2147483648 ||
      body.sortOrder > 2147483647
    ) {
      return res.status(400).json({ error: "Sort order must be a valid integer." });
    }
    updateInput.sortOrder = body.sortOrder;
  }

  if (Object.keys(updateInput).length === 0) {
    return res.status(400).json({ error: "Provide a name or sortOrder to update." });
  }

  const updateResult = await updateCategory(categoryId, updateInput);
  if (!updateResult)
    return res.status(404).json({ error: "Category Not Found." });

  return res.status(200).json({ category: updateResult });
};

export const deleteCategoryHandler: RequestHandler = async (req, res) => {
  const categoryId = Number(req.params.categoryId)
  if (!Number.isSafeInteger(categoryId) || categoryId <= 0)
    return res.status(400).json({ error: "Invalid Category ID." });

  const deleteResult = await deleteCategory(categoryId);

  switch (deleteResult.kind){
    case "category_in_use":
      return res.status(409).json({ error: "The category is used." })
    case "category_not_found":
      return res.status(404).json({ error: "Category Not Found." })
    case "deleted":
      return res.status(200).json({ message: "Deleted succefully." })
  }
}

//====Product====
export const listProductsHandler: RequestHandler = async (_req, res) => {
  const catalogProducts = await listProducts();
  const products = catalogProducts.map((product) => ({
    ...product,
    imageUrl: getProductImageUrl(product.imageKey),
  }));
  return res.status(200).json({ products });
};


type CreateProductBody = {
  categoryId?: unknown;
  name?: unknown;
  description?: unknown;
};

export const createProductHandler: RequestHandler = async (req, res) => {
  const body = req.body as CreateProductBody | undefined;
  const categoryId = Number(body?.categoryId);
  if (!body ||
    !body.name || typeof body.name !== "string" || body.name.trim().length === 0 ||
    typeof body.description !== "string" || body.description.trim().length === 0 ||
    !Number.isSafeInteger(categoryId) ||
    categoryId <= 0 ||
    categoryId > 2147483647
  ) {
    return res.status(400).json({ error: "Invalid Inputs." });
  }

  
  const file = req.file;
  if (!file)
    return res.status(400).json({ error: "Product image is required." });

  const imageResult = await storeProductImage(file);
  if (imageResult.kind === "unsupported_type")
    return res.status(400).json({ error: "Unsupported image type." });

  const input = {
    categoryId,
    name: body.name.trim(),
    description: body.description.trim(),
    imageKey: imageResult.imageKey,
  }

  try{
    const createProductResult = await createProduct(input);
    if (!createProductResult){
      await removeProductImage(imageResult.imageKey);
      return res.status(404).json({ error: "Missing Category." })
    }

    return res.status(201).json({ product: { ...createProductResult, imageUrl: getProductImageUrl(createProductResult.imageKey) } })

  } catch(error) {
    try {
      await removeProductImage(imageResult.imageKey);
    } catch (cleanupError) {
      console.error("Failed to clean up the uploaded product image.", cleanupError);
    }

    throw error;
  }
}

type UpdateProductBody = {
  categoryId?: unknown;
  name?: unknown;
  description?: unknown;
};
type UpdateProductInput = {
  categoryId?: number;
  name?: string;
  description?: string;
  imageKey?: string;
};
async function removeProductImageSafely(imageKey: string, productId: number, reason: string): Promise<void> {
  try {
    await removeProductImage(imageKey);
  } catch (cleanupError) {
    console.error(reason, { productId, imageKey, error: cleanupError });
  }
}

export const updateProductHandler: RequestHandler = async (req, res) => {
  const productId = Number(req.params.productId);
  if (!Number.isSafeInteger(productId) || productId <= 0)
    return res.status(400).json({ error: "Invalid Product ID." });

  const body = req.body as UpdateProductBody | undefined;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "Invalid product update body." });
  }

  const updateInput: UpdateProductInput = {};

  if (Object.hasOwn(body, "categoryId")) {
    const parsedCategoryId = Number(body.categoryId);
    if (!Number.isSafeInteger(parsedCategoryId) || parsedCategoryId <= 0 || parsedCategoryId > 2147483647) {
      return res.status(400).json({ error: "Invalid Category ID." });
    }
    updateInput.categoryId = parsedCategoryId;
  }

  if (Object.hasOwn(body, "name")) {
    if (typeof body.name !== "string" || body.name.trim().length === 0) {
      return res.status(400).json({ error: "Name must be a non-empty string." });
    }
    updateInput.name = body.name.trim();
  }

  if (Object.hasOwn(body, "description")) {
    if (typeof body.description !== "string" || body.description.trim().length === 0) {
      return res.status(400).json({ error: "Description must be a non-empty string." });
    }
    updateInput.description = body.description.trim();
  }

  const file = req.file;
  if (Object.keys(updateInput).length === 0 && !file) {
    return res.status(400).json({ error: "Provide at least one property to update (Name, Description, Category, or image)." });
  }

  let newImageKey: string | undefined;
  let oldImageKey: string | null = null;

  if (file) {
    oldImageKey = await oldProductImageKey(productId);
    if (!oldImageKey) {
      return res.status(404).json({ error: "Product Not Found." });
    }

    const imageResult = await storeProductImage(file);
    if (imageResult.kind === "unsupported_type") {
      return res.status(400).json({ error: "Unsupported image type." });
    }

    newImageKey = imageResult.imageKey;
    updateInput.imageKey = newImageKey;
  }

  let updateResult: Awaited<ReturnType<typeof updateProduct>>;
  try {
    updateResult = await updateProduct(productId, updateInput);
  } catch (error) {
    if (newImageKey) {
      await removeProductImageSafely(
        newImageKey,
        productId,
        "Product update failed, and the newly uploaded image could not be cleaned up."
      );
    }
    throw error;
  }

  switch (updateResult.kind) {
    case "category_not_found":
      if (newImageKey) {
        await removeProductImageSafely(
          newImageKey,
          productId,
          "Category was not found, and the newly uploaded image could not be cleaned up."
        );
      }
      return res.status(404).json({ error: "Category Not Found." });

    case "product_not_found":
      if (newImageKey) {
        await removeProductImageSafely(
          newImageKey,
          productId,
          "Product was not found, and the newly uploaded image could not be cleaned up."
        );
      }
      return res.status(404).json({ error: "Product Not Found." });

    case "updated":
      if (newImageKey && oldImageKey) {
        await removeProductImageSafely(
          oldImageKey,
          productId,
          "Product update succeeded, but the old image could not be removed."
        );
      }
      return res.status(200).json({ product: { ...updateResult.product, imageUrl: getProductImageUrl(updateResult.product.imageKey) } });
  }
};
export const archiveProductHandler: RequestHandler = async (req, res) => {
  const productId = Number(req.params.productId);
  if (!Number.isSafeInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: "Invalid Product ID." });
  }

  const result = await archiveProduct(productId);
  if (result.kind === "product_not_found") {
    return res.status(404).json({ error: "Product Not Found." });
  }

  return res.status(200).json({ message: "Product archived." });
};

export const restoreProductHandler: RequestHandler = async (req, res) => {
  const productId = Number(req.params.productId);
  if (!Number.isSafeInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: "Invalid Product ID." });
  }

  const result = await restoreProduct(productId);
  switch (result.kind) {
    case "product_not_found":
      return res.status(404).json({ error: "Product Not Found." });
    case "not_archived":
      return res.status(409).json({ error: "Product is not archived." });
    case "restored":
      return res.status(200).json({ message: "Product restored. Branches must opt in again." });
  }
};