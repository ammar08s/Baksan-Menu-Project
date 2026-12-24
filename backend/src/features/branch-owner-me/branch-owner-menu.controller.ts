import type { RequestHandler } from "express";
import { getAdminBranchMenu, getBranchOwnerMenu, updateAdminBranchProduct, updateBranchOwnerProduct } from "./branch-owner-menu.service.js";

export const getBranchOwnerMenuHandler: RequestHandler = async (_req, res) => {
  const branchId = res.locals.branchId;
  if (!branchId)
    return res.status(401).json({error: "Authentication required." })

  const {products, branch} = await getBranchOwnerMenu(branchId);
  return res.status(200).json({products: products, branch: branch})
}

type UpdateProductBody = {
  price: string;
  isListed: boolean;
  isAvailable: boolean;
}
export const updateBranchOwnerProductHandler: RequestHandler = async (req, res) => {
  const productId = Number(req.params.productId);

  if (!Number.isSafeInteger(productId) || productId <= 0)
    return res.status(400).json({ error: "Invalid Product ID." })
  
  const body = req.body as UpdateProductBody | undefined;
  if (!body)
    return res.status(400).json({ error: "Invalid body." })
  if (!(typeof body.price === "string" && typeof body.isListed === "boolean" && typeof body.isAvailable === "boolean"))
    return res.status(400).json({ error: "Invalid body." })

  const decimal10_2Regex = /^\d{1,8}(?:\.\d{1,2})?$/;
  if (!decimal10_2Regex.test(body.price))
    return res.status(400).json({ error: "Invalid Price Range." })

  const branchId = res.locals.branchId;
  if (!branchId)
    return res.status(401).json({error: "Authentication required." })

  const result = await updateBranchOwnerProduct(branchId, productId, body)
  if (!result)
    return res.status(404).json({ error: "Unavailable Product." })

  return res.status(200).json({ result })
}
export const getAdminBranchMenuHandler: RequestHandler = async (req, res) => {
  const branchId = req.params.branchId;
  if (!branchId || typeof branchId !== "string") {
    return res.status(400).json({ error: "Branch ID is required." });
  }

  const result = await getAdminBranchMenu(branchId);
  if (result.kind === "branch_not_found") {
    return res.status(404).json({ error: "Active branch not found." });
  }

  return res.status(200).json({ products: result.products });
};
type UpdateAdminBranchProductBody = {
  price?: unknown;
  isListed?: unknown;
  isAvailable?: unknown;
};

export const updateAdminBranchProductHandler: RequestHandler = async (req, res) => {
  const branchId = req.params.branchId;
  if (!branchId || typeof branchId !== "string") {
    return res.status(400).json({ error: "Branch ID is required." });
  }

  const productId = Number(req.params.productId);
  if (!Number.isSafeInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: "Invalid Product ID." });
  }

  const body = req.body as UpdateAdminBranchProductBody | undefined;
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    typeof body.price !== "string" ||
    typeof body.isListed !== "boolean" ||
    typeof body.isAvailable !== "boolean"
  ) {
    return res.status(400).json({ error: "Price, isListed, and isAvailable are required." });
  }

  const decimal10_2Regex = /^\d{1,8}(?:\.\d{1,2})?$/;
  if (!decimal10_2Regex.test(body.price)) {
    return res.status(400).json({ error: "Invalid Price Range." });
  }

  const result = await updateAdminBranchProduct(branchId, productId, {
    price: body.price,
    isListed: body.isListed,
    isAvailable: body.isAvailable,
  });

  switch (result.kind) {
    case "branch_not_found":
      return res.status(404).json({ error: "Active branch not found." });
    case "product_not_found":
      return res.status(404).json({ error: "Active product not found." });
    case "updated":
      return res.status(200).json({ settings: result.settings });
  }
};