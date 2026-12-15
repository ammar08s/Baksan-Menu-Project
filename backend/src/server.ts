import express, { type Request, type Response } from "express";
import { healthRouter } from "./routes/health.routes.js";

const app = express();
const port = Number(process.env.PORT) || 4000;

app.use(express.json());
app.use("/", healthRouter);

app.use((req: Request, res: Response) => {
  res.status(404).json({ ok: false, error: "Not Found." });
});

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
