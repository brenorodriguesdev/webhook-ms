// # src/main/factories/controllers/make-update-webhook-route-controller.ts
import type { UpdateWebhookRouteUseCase } from "@application/use-cases/update-webhook-route";
import { UpdateWebhookRouteController } from "@presentation/controllers/update-webhook-route.controller";

export function makeUpdateWebhookRouteController(
  useCase: UpdateWebhookRouteUseCase,
): UpdateWebhookRouteController {
  return new UpdateWebhookRouteController(useCase);
}
