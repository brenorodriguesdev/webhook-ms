import type { NextFunction, Request, Response } from "express";

/**
 * Captures the request body as a single buffer before any JSON parser runs.
 * Use only on routes that require HMAC over raw bytes.
 */
export function rawBodyMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const chunks: Buffer[] = [];
  req.on("data", (chunk: Buffer) => {
    chunks.push(chunk);
  });
  req.on("end", () => {
    req.rawBody = Buffer.concat(chunks);
    next();
  });
  req.on("error", (err) => {
    next(err);
  });
}
