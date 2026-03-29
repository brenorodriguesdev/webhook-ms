// # src/main/routes/webhook-routes.routes.ts
import { Router } from "express";
import type { HttpControllerSuite } from "@main/factories/controllers/http-controller-suite.types";

/** CRUD under `/webhook-routes`. */
export function registerWebhookRoutesRouter(controllers: HttpControllerSuite): Router {
  const router = Router();
  router.post("/", (req, res, next) => {
    void controllers.createWebhookRoute.handle(req, res).catch(next);
  });
  router.get("/", (req, res, next) => {
    void controllers.listWebhookRoutes.handle(req, res).catch(next);
  });
  router.get("/:id", (req, res, next) => {
    void controllers.getWebhookRoute.handle(req, res).catch(next);
  });
  router.put("/:id", (req, res, next) => {
    void controllers.updateWebhookRoute.handle(req, res).catch(next);
  });
  router.delete("/:id", (req, res, next) => {
    void controllers.deleteWebhookRoute.handle(req, res).catch(next);
  });
  return router;
}
