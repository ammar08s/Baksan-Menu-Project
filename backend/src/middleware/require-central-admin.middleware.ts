import type { RequestHandler } from "express";
import { Role } from "../generated/prisma/enums.js";
import { findUserById } from "../features/auth/auth.service.js";

export const requireCentralAdmin: RequestHandler = async (req, res, next) => {
  const userId = req.session.userId;

  if (!userId) {
    return res.status(401).json({ message: "Authentication required." })
  }
  
  const user = await findUserById(userId);

  if (!user){
    return res.status(401).json({ message: "Autentication required." })
  }

  if (user.mustChangePassword){
    return res.status(403).json({message: "Password Change required" })
  }

  if (user.role !== Role.CENTRAL_ADMIN){
    return res.status(403).json({message: "Authorization failed. "})
  }

  next();                                                            
}