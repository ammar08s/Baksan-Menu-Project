import type { RequestHandler } from "express";
import { listBranches } from "./branches.service.js";

export const listBranchesHandler: RequestHandler = async (_req, res) => {
  const branchesResult = await listBranches();
  return res.status(200).json({ branches: branchesResult })
}