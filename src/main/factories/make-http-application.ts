// # src/main/factories/make-http-application.ts
import express from "express";
import { errorHandlerMiddleware } from "@presentation/middlewares/error-handler";
import { registerApiDocsRoutes } from "@main/routes/docs.routes";
import { registerWebhookRoutesRouter } from "@main/routes/webhook-routes.routes";
import { registerWebhooksRouter } from "@main/routes/webhooks.routes";
import type { HttpObservabilityDeps } from "@main/factories/middlewares/http-observability.types";
import { makeHttpObservabilityStack } from "@main/factories/middlewares/make-http-observability-stack";
import type { HttpControllerSuite } from "./controllers/http-controller-suite.types";

/**
 * Express application — composition of routes and presentation middleware.
 * Inbound authentication stays outside (API Gateway).
 */
export function makeHttpApplication(
  controllers: HttpControllerSuite,
  observability?: HttpObservabilityDeps,
): express.Application {
  const app = express();

  if (observability) {
    for (const mw of makeHttpObservabilityStack(observability)) {
      app.use(mw);
    }
  }

  app.use("/docs", registerApiDocsRoutes());

  app.use(
    "/webhook-routes",
    express.json({ limit: "256kb" }),
    registerWebhookRoutesRouter(controllers),
  );
  app.use("/webhooks", registerWebhooksRouter(controllers));
  app.use(errorHandlerMiddleware);

  return app;
}
