import { DeleteWebhookRouteUseCase } from "@application/use-cases/delete-webhook-route";
import type { CoreAdapters } from "@main/factories/infra/core-adapters.types";

export function makeDeleteWebhookRouteUseCase(core: CoreAdapters): DeleteWebhookRouteUseCase {
  return new DeleteWebhookRouteUseCase(core.routes, core.logger, core.metrics);
}
