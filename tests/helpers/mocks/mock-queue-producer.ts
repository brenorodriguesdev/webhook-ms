// # tests/helpers/mocks/mock-queue-producer.ts
import type { QueueProducer } from "@domain/contracts";
import type { WebhookEventMessage } from "@domain/entities";

export class MockQueueProducer implements QueueProducer {
  readonly messages: WebhookEventMessage[] = [];

  async enqueue(message: WebhookEventMessage): Promise<void> {
    this.messages.push(message);
  }
}
