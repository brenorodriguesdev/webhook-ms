// # src/main/factories/services/make-transform-webhook-payload-service.ts
import { TransformWebhookPayloadService } from "@application/services/transform-webhook-payload.service";
import type { CoreAdapters } from "@main/factories/infra/core-adapters.types";

export function makeTransformWebhookPayloadService(
  core: CoreAdapters,
): TransformWebhookPayloadService {
  return new TransformWebhookPayloadService(core.logger);
}
