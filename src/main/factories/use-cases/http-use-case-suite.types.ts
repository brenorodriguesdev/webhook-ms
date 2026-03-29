import type { CreateWebhookRouteUseCase } from "@application/use-cases/create-webhook-route";
import type { DeleteWebhookRouteUseCase } from "@application/use-cases/delete-webhook-route";
import type { GetWebhookRouteUseCase } from "@application/use-cases/get-webhook-route";
import type { ReceiveWebhookUseCase } from "@application/use-cases/receive-webhook.use-case";
import type { ListWebhookRoutesUseCase } from "@application/use-cases/list-webhook-routes";
import type { UpdateWebhookRouteUseCase } from "@application/use-cases/update-webhook-route";

export type HttpUseCaseSuite = {
  readonly receiveWebhook: ReceiveWebhookUseCase;
  readonly createWebhookRoute: CreateWebhookRouteUseCase;
  readonly listWebhookRoutes: ListWebhookRoutesUseCase;
  readonly getWebhookRoute: GetWebhookRouteUseCase;
  readonly updateWebhookRoute: UpdateWebhookRouteUseCase;
  readonly deleteWebhookRoute: DeleteWebhookRouteUseCase;
};
