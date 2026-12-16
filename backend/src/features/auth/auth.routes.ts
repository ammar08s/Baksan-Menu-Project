import { Router } from "express";
import { changePasswordHandler, login, logout, getCurrentUser } from "./auth.controller.js";
import { requireAuth } from "../../middleware/require-auth.middleware.js";
import { requireCsrf } from "../../middleware/require-csrf.middleware.js";


const authRouter = Router()

authRouter.post("/auth/login", login);
authRouter.post("/auth/logout", requireAuth, requireCsrf, logout);
authRouter.get("/auth/me", requireAuth, getCurrentUser);
authRouter.post("/auth/change-password", requireAuth, requireCsrf, changePasswordHandler)

export {authRouter}