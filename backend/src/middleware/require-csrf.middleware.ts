import { timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";

const tokenPattern = /^[a-f0-9]{64}$/i;

export const requireCsrf: RequestHandler = (req, res, next) => {
  const sessionToken = req.session.csrfToken;
  const requestToken = req.get("X-CSRF-Token");

  if (!sessionToken || !requestToken || !tokenPattern.test(sessionToken) || !tokenPattern.test(requestToken)){
    return res.status(403).json({ error: "CSRF validation failed." });
  }

  const expected = Buffer.from(sessionToken, "hex")
  const received = Buffer.from(requestToken, "hex")

  if (!timingSafeEqual(expected, received)) {
    return res.status(403).json({ error: "CSRF validation failed." });
  }

  next();
}