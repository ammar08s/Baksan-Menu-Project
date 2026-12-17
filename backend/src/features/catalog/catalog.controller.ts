import type { RequestHandler } from "express";
import { createCategory, deleteCategory, listCategories, updateCategory } from "./catalog.service.js";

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