import { Router } from "express";
import { login, getCurrentUser } from "./auth.controller.js";


const authRouter = Router()

authRouter.post("/auth/login", login);
authRouter.get("/auth/me", getCurrentUser);

export {authRouter}