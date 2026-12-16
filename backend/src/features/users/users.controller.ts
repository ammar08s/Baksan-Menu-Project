import type { Request, Response } from "express";
import { createBranchOwner as createOwner } from "./users.service.js";
import { parseParamsToString } from "../helpers/parseBranchId.js";

type createOwnerBody = {
    email?: unknown;
}

export async function createBranchOwnerHandler(req: Request, res: Response) {
  const body = req.body as createOwnerBody | undefined;
  const candidate = body?.email;
  const emailFormatRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  if (typeof candidate !== "string" ) 
    return res.status(400).json({ error: "Invalid Email." })

  const email = candidate.trim().toLowerCase();

  if (!email) 
    return res.status(400).json({ error: "Email is empty." });

  if (!emailFormatRegex.test(email))
    return res.status(400).json({ error: "Invalid Email." })

  const branchId = parseParamsToString(req.params.branchId);
  if (branchId === null)
    return res.status(400).json({ error: "Invalid branchId" });

  const result = await createOwner(branchId, email)

  switch (result.kind) {
    case "created":
      return res.status(201).json({user: result.user, temporaryPassword: result.temporaryPassword })
    case "email_taken":
      return res.status(409).json({ error: "The email is exist." })
    case "branch_unavailable":
      return res.status(400).json({ error: "Branch not Found." })
  }
  
}