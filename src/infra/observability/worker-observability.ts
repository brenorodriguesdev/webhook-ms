// # src/infra/observability/worker-observability.ts
import type { Logger, Metrics, Tracer } from "@domain/contracts";
import type { WebhookEventMessage } from "@domain/entities";

export type WorkerHandlerResult = {
  readonly success: boolean;
  readonly shouldDeleteFromQueue: boolean;
};

export type WorkerObservabilityDeps = {
  readonly serviceName: string;
  readonly tracer: Tracer;
  readonly logger: Logger;
  readonly metrics: Metrics;
};

/**
 * Wraps worker message handling with spans, structured logs, and counters.
 */
export async function runWithWorkerMessageObservability(
  deps: WorkerObservabilityDeps,
  message: WebhookEventMessage,
  handle: () => Promise<WorkerHandlerResult>,
): Promise<WorkerHandlerResult> {
  const span = deps.tracer.startSpan("worker.sqs.message", {
    "webhook.source": message.source,
    "webhook.eventType": message.eventType,
    "webhook.eventId": message.eventId,
    "webhook.routeId": message.routeConfigurationId,
  });

  deps.logger.info("worker.message.received", {
    eventId: message.eventId,
    source: message.source,
    eventType: message.eventType,
  });
  deps.metrics.increment("webhook.worker.messages.received", 1, {
    source: message.source,
  });

  try {
    const result = await handle();
    if (result.success) {
      deps.metrics.increment("webhook.worker.messages.success", 1, {
        source: message.source,
      });
    } else {
      deps.metrics.increment("webhook.worker.messages.deferred", 1, {
        source: message.source,
      });
    }
    return result;
  } catch (e) {
    deps.metrics.increment("webhook.worker.messages.failure", 1, {
      source: message.source,
    });
    throw e;
  } finally {
    span.end();
  }
}
