import { RequestHandler } from "express";
import { Role } from "../generated/prisma/enums.js";
import { findUserById } from "../features/auth/auth.service.js";
import { prisma } from "../lib/prisma.js"

export const requireBranchOwner: RequestHandler = async (req, res, next) => {
  const userId = req.session.userId;
  if (!userId)
    return res.status(401).json({ error: "Authentication required." })

  const user = await findUserById(userId);
  if (!user) 
    return res.status(401).json({ error: "Authentication required." })

  if (user.role !== Role.BRANCH_OWNER)
    return res.status(403).json({ error: "Authorization required" })

  if (user.mustChangePassword || !user.branchId)
    return res.status(403).json({error: "Must change the password or the account has no assigned branch" })

  const branch = await prisma.branch.findUnique({
    where: {id: user.branchId},
    select: {deactivatedAt: true},
  });

  if (!branch || branch.deactivatedAt)
    return res.status(403).json({ error: "Branch access is unavailable." })

  res.locals.branchId = user.branchId;
  next()
}