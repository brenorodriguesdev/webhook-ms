import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";
import type { QueueProducer } from "@domain/contracts";
import type { WebhookEventMessage } from "@domain/entities";

export class SqsQueueProducer implements QueueProducer {
  constructor(
    private readonly client: SQSClient,
    private readonly queueUrl: string,
  ) {}

  async enqueue(message: WebhookEventMessage): Promise<void> {
    if (this.queueUrl === "") {
      throw new Error("SQS_QUEUE_URL is not set");
    }
    // TODO: message attributes (optional); size guard vs 256 KB
    const body = JSON.stringify(message);
    await this.client.send(
      new SendMessageCommand({
        QueueUrl: this.queueUrl,
        MessageBody: body,
      }),
    );
  }
}
