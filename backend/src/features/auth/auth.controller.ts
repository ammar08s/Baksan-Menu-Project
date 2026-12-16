import type { Request, Response } from "express";
import { findUserById ,verifyCredentials } from "./auth.service.js";
import { randomBytes } from "node:crypto";

type LoginRequestBody = {
  email?: unknown;
  password?: unknown;
};

export async function login(req: Request, res: Response) {
  const body = req.body as LoginRequestBody | undefined;

  const email = 
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

  const password = 
    typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = await verifyCredentials(email, password);

  if (!user){
    return res.status(401).json({ error: "Invalid Email or Password" });
  }

  req.session.regenerate((error) => {
    if (error) {
      return res.status(500).json({ error: "Unable to start a session" });
    }

    const csrfToken = randomBytes(32).toString("hex")

    req.session.userId = user.id
    req.session.csrfToken = csrfToken

    req.session.save((error) => {
      if (error)
        return res.status(500).json({ error: "Unable to start a session" })

      res.status(200).json({
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          branchId: user.branchId,
          mustChangePassword: user.mustChangePassword,
        },
        csrfToken,
      });
    });
  });
}

export async function getCurrentUser(req: Request, res: Response) {
  const userId = req.session.userId;

  if (!userId)
    return res.status(401).json({ error: "Authentication required." })

  const user = await findUserById(userId);

  if (!user)
    return res.status(401).json({ error: "Authentication required." })

  return res.status(200).json({ user })
}