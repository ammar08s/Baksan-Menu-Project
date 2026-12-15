import { Router, type Request, type Response } from "express";

export const healthRouter = Router();

healthRouter.get("/health", (req: Request, res: Response) =>{
    res.status(200).json({
        status: "ok",
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
    })
})