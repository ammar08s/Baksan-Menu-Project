import type { Request, Response } from "express";
import { findUserById, verifyCredentials, changePassword as changeUserPassword } from "./auth.service.js";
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

  return res.status(200).json({ user, csrfToken: req.session.csrfToken })
}


type ChangePasswordRequestBody = {
  currentPassword?: unknown;
  newPassword?: unknown;
}

export async function changePasswordHandler(req: Request, res: Response) {
  const userId = req.session.userId;

  if (!userId) {
    return res.status(401).json({ error: "Authentication required." });
  }

  const body = req.body as ChangePasswordRequestBody | undefined;
  const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";

  const  currentLength = Array.from(currentPassword).length;
  const newLength = Array.from(newPassword).length;

  if (!currentPassword || currentLength > 256) 
    return res.status(400).json({ error: "Current Password is required." })

  if (newLength < 8 || newLength > 256) 
    return res.status(400).json({ error: "New password must be between 8 and 256 characters." })

  const result = await changeUserPassword(userId, currentPassword, newPassword);

  switch (result){
    case "changed":
      return res.status(200).json({ message: "Password changed.", mustChangePassword: false })
    case "user_not_found":
      return res.status(401).json({ error: "Authentication required." })
    case "incorrect_current_password":
      return res.status(400).json({ error: "Current password is incorrect." })
    case "concurrent_change":
      return res.status(409).json({
        error: "Password changed in another request. Please sign in again.",
      })
  }
}

export function logout(req: Request, res: Response) {
  req.session.destroy((error) => {
    if (error){
      return res.status(500).json({ message: "Cant destroy the session now." })
    }

    res.clearCookie("connect.sid", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/"
    })
    return res.status(204).end();
  })
}