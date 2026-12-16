import type { RequestHandler } from "express";
import { getBranchOwnerMenu, updateBranchOwnerProduct } from "./branch-owner-menu.service.js";

export const getBranchOwnerMenuHandler: RequestHandler = async (_req, res) => {
  const branchId = res.locals.branchId;
  if (!branchId)
    return res.status(401).json({error: "Authentication required." })

  const branchProducts = await getBranchOwnerMenu(branchId);
  return res.status(200).json({products: branchProducts})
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