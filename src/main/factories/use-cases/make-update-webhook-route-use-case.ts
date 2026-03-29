import { UpdateWebhookRouteUseCase } from "@application/use-cases/update-webhook-route";
import type { CoreAdapters } from "@main/factories/infra/core-adapters.types";

export function makeUpdateWebhookRouteUseCase(core: CoreAdapters): UpdateWebhookRouteUseCase {
  return new UpdateWebhookRouteUseCase(core.routes, core.logger, core.metrics);
}
