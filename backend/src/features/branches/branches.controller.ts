import type { RequestHandler } from "express";
import { createBranch, deactivateBranch, listBranches } from "./branches.service.js";

export const listBranchesHandler: RequestHandler = async (_req, res) => {
  const branchesResult = await listBranches();
  return res.status(200).json({ branches: branchesResult })
}

type CreateBranchBody = {
  name: string;
}
export const createBranchHandler: RequestHandler = async (req, res) => {
  const branchNameBody = req.body as CreateBranchBody | undefined;

  if (!branchNameBody || typeof branchNameBody.name !== "string" || branchNameBody.name.trim() === "")
    return res.status(400).json({ error: "Invalid Body." })
  const newBranch = await createBranch(branchNameBody.name.trim())
  return res.status(201).json({ branch: newBranch })
}
export const deactivateBranchHandler: RequestHandler = async (req, res) => {
  const branchId = req.params.branchId;
  if (!branchId || typeof branchId !== "string" || branchId.trim().length === 0) {
    return res.status(400).json({ error: "Branch ID is required." });
  }

  const result = await deactivateBranch(branchId);
  switch (result.kind) {
    case "branch_not_found":
      return res.status(404).json({ error: "Branch Not Found." });
    case "already_deactivated":
      return res.status(200).json({ message: "Branch was already deactivated." });
    case "deactivated":
      return res.status(200).json({ message: "Branch deactivated." });
  }
};