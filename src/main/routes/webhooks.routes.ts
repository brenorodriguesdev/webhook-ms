// # src/main/routes/webhooks.routes.ts
import { Router } from "express";
import { rawBodyMiddleware } from "@presentation/middlewares/raw-body";
import type { HttpControllerSuite } from "@main/factories/controllers/http-controller-suite.types";

/** `POST /webhooks/:source` (mount at `/webhooks`). */
export function registerWebhooksRouter(controllers: HttpControllerSuite): Router {
  const router = Router();
  router.post(
    "/:source",
    rawBodyMiddleware,
    (req, res, next) => {
      void controllers.receiveWebhook.handle(req, res).catch(next);
    },
  );
  return router;
}
