import type { Logger, Metrics, Tracer, WebhookRouteRepository } from "@domain/contracts";
import type { WebhookEventMessage } from "@domain/entities";
import type { DelegateWebhookEventService } from "@application/services/delegate-webhook-event.service";
import type { TransformWebhookPayloadService } from "@application/services/transform-webhook-payload.service";

export type ProcessWorkerMessageResult = {
  readonly success: boolean;
  readonly shouldDeleteFromQueue: boolean;
};

export class ProcessWorkerMessageUseCase {
  constructor(
    private readonly routes: WebhookRouteRepository,
    private readonly transform: TransformWebhookPayloadService,
    private readonly delegate: DelegateWebhookEventService,
    private readonly logger: Logger,
    private readonly metrics: Metrics,
    private readonly tracer: Tracer,
  ) {}

  async execute(_message: WebhookEventMessage): Promise<ProcessWorkerMessageResult> {
    void this.routes;
    void this.transform;
    void this.delegate;
    this.logger.info("process worker message (scaffold)");
    this.metrics.increment("webhook.worker.received.total");
    void this.tracer;
    throw new Error("ProcessWorkerMessageUseCase not implemented");
  }
}
