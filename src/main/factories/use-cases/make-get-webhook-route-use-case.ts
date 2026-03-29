import { GetWebhookRouteUseCase } from "@application/use-cases/get-webhook-route";
import type { CoreAdapters } from "@main/factories/infra/core-adapters.types";

export function makeGetWebhookRouteUseCase(core: CoreAdapters): GetWebhookRouteUseCase {
  return new GetWebhookRouteUseCase(core.routes, core.logger);
}
