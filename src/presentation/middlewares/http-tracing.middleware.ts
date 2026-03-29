// # src/presentation/middlewares/http-tracing.middleware.ts
import { trace } from "@opentelemetry/api";
import type { NextFunction, Request, Response } from "express";

/**
 * Creates an HTTP server span per request; attaches method, route template when available, status.
 */
export function createHttpTracingMiddleware(scopeName: string): (
  req: Request,
  res: Response,
  next: NextFunction,
) => void {
  return (req, res, next) => {
    const tracer = trace.getTracer(scopeName);
    const routePath = req.route?.path ? String(req.baseUrl + req.route.path) : req.path;
    const span = tracer.startSpan(`${req.method} ${routePath}`, {
      attributes: {
        "http.method": req.method,
        "http.target": req.path,
        "http.route": routePath,
      },
    });

    res.on("finish", () => {
      span.setAttribute("http.status_code", res.statusCode);
      span.end();
    });

    next();
  };
}
