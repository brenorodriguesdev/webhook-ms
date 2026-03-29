// # src/presentation/middlewares/http-request-logging.middleware.ts
import type { Logger } from "@domain/contracts";
import type { NextFunction, Request, Response } from "express";

const SENSITIVE_HEADERS = new Set([
  "authorization",
  "cookie",
  "x-api-key",
  "x-amz-security-token",
]);

function safeHeaderSnapshot(req: Request): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(req.headers)) {
    if (v === undefined) continue;
    const lower = k.toLowerCase();
    out[k] = SENSITIVE_HEADERS.has(lower) ? "[redacted]" : Array.isArray(v) ? v.join(",") : v;
  }
  return out;
}

/**
 * Structured access logs (method, path, status, duration). No bodies are logged.
 */
export function createHttpRequestLoggingMiddleware(logger: Logger): (
  req: Request,
  res: Response,
  next: NextFunction,
) => void {
  return (req, res, next) => {
    const start = performance.now();
    res.on("finish", () => {
      const durationMs = Math.round(performance.now() - start);
      logger.info("http.request.completed", {
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        durationMs,
        requestId: req.requestId,
        traceId: req.traceId,
        headers: safeHeaderSnapshot(req),
      });
    });
    next();
  };
}
