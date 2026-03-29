// # src/main/factories/controllers/compose-http-controller-suite.ts
import type { HttpUseCaseSuite } from "@main/factories/use-cases/http-use-case-suite.types";
import type { HttpControllerSuite } from "./http-controller-suite.types";
import { makeCreateWebhookRouteController } from "./make-create-webhook-route-controller";
import { makeDeleteWebhookRouteController } from "./make-delete-webhook-route-controller";
import { makeGetWebhookRouteController } from "./make-get-webhook-route-controller";
import { makeListWebhookRoutesController } from "./make-list-webhook-routes-controller";
import { makeReceiveWebhookController } from "./make-receive-webhook-controller";
import { makeUpdateWebhookRouteController } from "./make-update-webhook-route-controller";

export function composeHttpControllerSuite(useCases: HttpUseCaseSuite): HttpControllerSuite {
  return {
    receiveWebhook: makeReceiveWebhookController(useCases.receiveWebhook),
    createWebhookRoute: makeCreateWebhookRouteController(useCases.createWebhookRoute),
    listWebhookRoutes: makeListWebhookRoutesController(useCases.listWebhookRoutes),
    getWebhookRoute: makeGetWebhookRouteController(useCases.getWebhookRoute),
    updateWebhookRoute: makeUpdateWebhookRouteController(useCases.updateWebhookRoute),
    deleteWebhookRoute: makeDeleteWebhookRouteController(useCases.deleteWebhookRoute),
  };
}
