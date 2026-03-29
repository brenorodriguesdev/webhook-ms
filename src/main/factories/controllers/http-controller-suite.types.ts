// # src/main/factories/controllers/http-controller-suite.types.ts
import type { CreateWebhookRouteController } from "@presentation/controllers/create-webhook-route.controller";
import type { DeleteWebhookRouteController } from "@presentation/controllers/delete-webhook-route.controller";
import type { GetWebhookRouteController } from "@presentation/controllers/get-webhook-route.controller";
import type { ListWebhookRoutesController } from "@presentation/controllers/list-webhook-routes.controller";
import type { ReceiveWebhookController } from "@presentation/controllers/receive-webhook.controller";
import type { UpdateWebhookRouteController } from "@presentation/controllers/update-webhook-route.controller";

export type HttpControllerSuite = {
  readonly receiveWebhook: ReceiveWebhookController;
  readonly createWebhookRoute: CreateWebhookRouteController;
  readonly listWebhookRoutes: ListWebhookRoutesController;
  readonly getWebhookRoute: GetWebhookRouteController;
  readonly updateWebhookRoute: UpdateWebhookRouteController;
  readonly deleteWebhookRoute: DeleteWebhookRouteController;
};
