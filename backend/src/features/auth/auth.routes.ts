import { Router } from "express";
import { login, getCurrentUser } from "./auth.controller.js";
import { requireAuth } from "../../middleware/require-auth.middleware.js";


const authRouter = Router()

authRouter.post("/auth/login", login);
authRouter.get("/auth/me", requireAuth, getCurrentUser);

export {authRouter}