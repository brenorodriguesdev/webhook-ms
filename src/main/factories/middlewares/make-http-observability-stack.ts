// # src/main/factories/middlewares/make-http-observability-stack.ts
import type { HttpObservabilityDeps } from "@main/factories/middlewares/http-observability.types";
import { createCorrelationMiddleware } from "@presentation/middlewares/correlation.middleware";
import { createHttpMetricsMiddleware } from "@presentation/middlewares/http-metrics.middleware";
import { createHttpRequestLoggingMiddleware } from "@presentation/middlewares/http-request-logging.middleware";
import { createHttpTracingMiddleware } from "@presentation/middlewares/http-tracing.middleware";
import type { RequestHandler } from "express";

/** Ordered middlewares applied before route handlers. */
export function makeHttpObservabilityStack(deps: HttpObservabilityDeps): RequestHandler[] {
  return [
    createCorrelationMiddleware(),
    createHttpTracingMiddleware(deps.serviceName),
    createHttpMetricsMiddleware(deps.metrics),
    createHttpRequestLoggingMiddleware(deps.logger),
  ];
}
