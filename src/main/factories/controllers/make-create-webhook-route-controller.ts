// # src/main/factories/controllers/make-create-webhook-route-controller.ts
import type { CreateWebhookRouteUseCase } from "@application/use-cases/create-webhook-route";
import { CreateWebhookRouteController } from "@presentation/controllers/create-webhook-route.controller";

export function makeCreateWebhookRouteController(
  useCase: CreateWebhookRouteUseCase,
): CreateWebhookRouteController {
  return new CreateWebhookRouteController(useCase);
}
