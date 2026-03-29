// # src/presentation/middlewares/http-metrics.middleware.ts
import type { Metrics } from "@domain/contracts";
import type { NextFunction, Request, Response } from "express";

/**
 * Records request duration histogram and status-class counters for HTTP traffic.
 */
export function createHttpMetricsMiddleware(metrics: Metrics): (
  req: Request,
  res: Response,
  next: NextFunction,
) => void {
  return (req, res, next) => {
    const start = performance.now();
    res.on("finish", () => {
      const durationMs = performance.now() - start;
      const status = res.statusCode;
      const statusClass = `${Math.floor(status / 100)}xx`;
      metrics.increment("http.server.requests", 1, {
        method: req.method,
        status_class: statusClass,
      });
      metrics.recordHistogram("http.server.duration_ms", durationMs, {
        method: req.method,
        status_class: statusClass,
      });
      if (status >= 500) {
        metrics.increment("http.server.errors", 1, { method: req.method });
      }
    });
    next();
  };
}
