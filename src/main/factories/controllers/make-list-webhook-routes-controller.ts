// # src/main/factories/controllers/make-list-webhook-routes-controller.ts
import type { ListWebhookRoutesUseCase } from "@application/use-cases/list-webhook-routes";
import { ListWebhookRoutesController } from "@presentation/controllers/list-webhook-routes.controller";

export function makeListWebhookRoutesController(
  useCase: ListWebhookRoutesUseCase,
): ListWebhookRoutesController {
  return new ListWebhookRoutesController(useCase);
}
