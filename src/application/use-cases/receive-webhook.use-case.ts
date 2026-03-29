// # src/application/use-cases/receive-webhook.use-case.ts
import { randomUUID } from "node:crypto";
import type {
  Logger,
  Metrics,
  QueueProducer,
  SignatureVerifier,
  Tracer,
  WebhookRouteRepository,
} from "@domain/contracts";
import { RouteNotFoundError } from "@domain/errors";

export type ReceiveWebhookInput = {
  readonly source: string;
  readonly rawBody: Buffer;
  readonly headers: Readonly<Record<string, string>>;
  readonly eventType: string;
  readonly payload: Record<string, unknown>;
  readonly traceId?: string;
};

export type ReceiveWebhookResult = {
  readonly eventId: string;
  readonly traceId: string;
  readonly receivedAt: string;
};

export class ReceiveWebhookUseCase {
  constructor(
    private readonly routes: WebhookRouteRepository,
    private readonly verifier: SignatureVerifier,
    private readonly queue: QueueProducer,
    private readonly logger: Logger,
    private readonly metrics: Metrics,
    private readonly tracer: Tracer,
  ) {}

  async execute(input: ReceiveWebhookInput): Promise<ReceiveWebhookResult> {
    const route = await this.routes.findActiveBySourceAndEventType(input.source, input.eventType);
    if (!route) {
      throw new RouteNotFoundError(
        `No active route for source=${input.source} eventType=${input.eventType}`,
        input.source,
        input.eventType,
      );
    }

    await this.verifier.verify({
      strategy: route.inboundVerification,
      rawBody: input.rawBody,
      headers: input.headers,
    });

    const eventId = randomUUID();
    const receivedAt = new Date().toISOString();
    const traceId = input.traceId ?? this.tracer.getTraceContext()?.traceId ?? randomUUID();

    const span = this.tracer.startSpan("receive_webhook.enqueue", {
      "webhook.source": input.source,
      "webhook.eventType": input.eventType,
      "webhook.routeId": route.id,
    });

    try {
      await this.queue.enqueue({
        schemaVersion: "1",
        eventId,
        source: input.source,
        eventType: input.eventType,
        receivedAt,
        traceId,
        routeConfigurationId: route.id,
        payload: input.payload,
      });
      this.metrics.increment("webhook.events.enqueued.total", 1, {
        source: input.source,
        event_type: input.eventType,
      });
      this.logger.info("webhook.event.enqueued", {
        eventId,
        source: input.source,
        eventType: input.eventType,
        routeId: route.id,
      });
      return { eventId, traceId, receivedAt };
    } finally {
      span.end();
    }
  }
}
