/**
 * Composition notes for HTTP middleware (see `http-application.factory.ts`).
 * - Route-scoped raw body: only `POST /webhooks/:source` (see `main/routes/webhooks.routes.ts`).
 * - Global error handler: registered after routes so async `next(err)` is handled.
 */
export const HTTP_MIDDLEWARE_ORDER_NOTES = [
  "rawBodyMiddleware — webhooks route only",
  "express.json — /webhook-routes only",
  "errorHandlerMiddleware — last",
] as const;
