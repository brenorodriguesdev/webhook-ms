import { ReceiveWebhookUseCase } from "@application/use-cases/receive-webhook.use-case";
import type { CoreAdapters } from "@main/factories/infra/core-adapters.types";

export function makeReceiveWebhookUseCase(core: CoreAdapters): ReceiveWebhookUseCase {
  return new ReceiveWebhookUseCase(
    core.routes,
    core.signatureVerifier,
    core.queueProducer,
    core.logger,
    core.metrics,
    core.tracer,
  );
}
