// # src/main/factories/controllers/make-receive-webhook-controller.ts
import type { ReceiveWebhookUseCase } from "@application/use-cases/receive-webhook.use-case";
import { ReceiveWebhookController } from "@presentation/controllers/receive-webhook.controller";

export function makeReceiveWebhookController(
  receiveWebhook: ReceiveWebhookUseCase,
): ReceiveWebhookController {
  return new ReceiveWebhookController(receiveWebhook);
}
