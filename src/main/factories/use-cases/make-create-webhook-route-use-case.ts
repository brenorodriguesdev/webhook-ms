import { CreateWebhookRouteUseCase } from "@application/use-cases/create-webhook-route";
import type { CoreAdapters } from "@main/factories/infra/core-adapters.types";

export function makeCreateWebhookRouteUseCase(core: CoreAdapters): CreateWebhookRouteUseCase {
  return new CreateWebhookRouteUseCase(core.routes, core.logger, core.metrics);
}
