import { ListWebhookRoutesUseCase } from "@application/use-cases/list-webhook-routes";
import type { CoreAdapters } from "@main/factories/infra/core-adapters.types";

export function makeListWebhookRoutesUseCase(core: CoreAdapters): ListWebhookRoutesUseCase {
  return new ListWebhookRoutesUseCase(core.routes, core.logger);
}
