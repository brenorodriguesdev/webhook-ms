import type { CoreAdapters } from "@main/factories/infra/core-adapters.types";
import type { HttpUseCaseSuite } from "./http-use-case-suite.types";
import { makeCreateWebhookRouteUseCase } from "./make-create-webhook-route-use-case";
import { makeDeleteWebhookRouteUseCase } from "./make-delete-webhook-route-use-case";
import { makeGetWebhookRouteUseCase } from "./make-get-webhook-route-use-case";
import { makeListWebhookRoutesUseCase } from "./make-list-webhook-routes-use-case";
import { makeReceiveWebhookUseCase } from "./make-receive-webhook-use-case";
import { makeUpdateWebhookRouteUseCase } from "./make-update-webhook-route-use-case";

export function composeHttpUseCaseSuite(core: CoreAdapters): HttpUseCaseSuite {
  return {
    receiveWebhook: makeReceiveWebhookUseCase(core),
    createWebhookRoute: makeCreateWebhookRouteUseCase(core),
    listWebhookRoutes: makeListWebhookRoutesUseCase(core),
    getWebhookRoute: makeGetWebhookRouteUseCase(core),
    updateWebhookRoute: makeUpdateWebhookRouteUseCase(core),
    deleteWebhookRoute: makeDeleteWebhookRouteUseCase(core),
  };
}
