import type { DelegateWebhookEventService } from "@application/services/delegate-webhook-event.service";
import type { TransformWebhookPayloadService } from "@application/services/transform-webhook-payload.service";
import { ProcessWorkerMessageUseCase } from "@application/use-cases/process-worker-message";
import type { CoreAdapters } from "@main/factories/infra/core-adapters.types";

export function makeProcessWorkerMessageUseCase(
  core: CoreAdapters,
  transform: TransformWebhookPayloadService,
  delegate: DelegateWebhookEventService,
): ProcessWorkerMessageUseCase {
  return new ProcessWorkerMessageUseCase(
    core.routes,
    transform,
    delegate,
    core.logger,
    core.metrics,
    core.tracer,
  );
}
