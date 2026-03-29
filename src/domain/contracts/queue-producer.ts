import type { WebhookEventMessage } from "@domain/entities/webhook-event-message";

export interface QueueProducer {
  enqueue(message: WebhookEventMessage): Promise<void>;
}
