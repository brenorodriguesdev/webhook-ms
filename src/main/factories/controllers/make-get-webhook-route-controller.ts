// # src/main/factories/controllers/make-get-webhook-route-controller.ts
import type { GetWebhookRouteUseCase } from "@application/use-cases/get-webhook-route";
import { GetWebhookRouteController } from "@presentation/controllers/get-webhook-route.controller";

export function makeGetWebhookRouteController(
  useCase: GetWebhookRouteUseCase,
): GetWebhookRouteController {
  return new GetWebhookRouteController(useCase);
}
