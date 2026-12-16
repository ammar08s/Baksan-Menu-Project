import { Router } from "express";
import { getPublicMenuHandler } from "./public-menu.controller.js";

const publicMenuRouter = Router();

publicMenuRouter.get("/menu/:publicId", getPublicMenuHandler)

export { publicMenuRouter }