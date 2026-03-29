// # src/main/factories/controllers/make-delete-webhook-route-controller.ts
import type { DeleteWebhookRouteUseCase } from "@application/use-cases/delete-webhook-route";
import { DeleteWebhookRouteController } from "@presentation/controllers/delete-webhook-route.controller";

export function makeDeleteWebhookRouteController(
  useCase: DeleteWebhookRouteUseCase,
): DeleteWebhookRouteController {
  return new DeleteWebhookRouteController(useCase);
}
