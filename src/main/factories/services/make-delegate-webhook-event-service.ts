// # src/main/factories/services/make-delegate-webhook-event-service.ts
import { DelegateWebhookEventService } from "@application/services/delegate-webhook-event.service";
import type { CoreAdapters } from "@main/factories/infra/core-adapters.types";

export function makeDelegateWebhookEventService(
  core: CoreAdapters,
): DelegateWebhookEventService {
  return new DelegateWebhookEventService(core.outboundHttp, core.logger, core.metrics);
}
