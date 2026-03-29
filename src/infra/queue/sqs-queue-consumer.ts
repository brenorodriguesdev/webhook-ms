import {
  DeleteMessageCommand,
  ReceiveMessageCommand,
  SQSClient,
} from "@aws-sdk/client-sqs";
import type { ProcessWorkerMessageUseCase } from "@application/use-cases/process-worker-message";
import type { Logger } from "@domain/contracts";
import type { WebhookEventMessage } from "@domain/entities";
import type { WorkerObservabilityDeps } from "@infra/observability/worker-observability";
import { runWithWorkerMessageObservability } from "@infra/observability/worker-observability";

export type SqsConsumerOptions = {
  readonly waitTimeSeconds: number;
  readonly maxNumberOfMessages: number;
  readonly visibilityTimeoutSeconds: number;
};

const defaultOptions: SqsConsumerOptions = {
  waitTimeSeconds: 20,
  maxNumberOfMessages: 10,
  visibilityTimeoutSeconds: 120,
};

/**
 * Long-poll loop; TODO: graceful shutdown, ChangeMessageVisibility for long work.
 */
export class SqsQueueConsumer {
  constructor(
    private readonly client: SQSClient,
    private readonly queueUrl: string,
    private readonly processMessage: ProcessWorkerMessageUseCase,
    private readonly logger: Logger,
    private readonly options: SqsConsumerOptions = defaultOptions,
    private readonly workerObservability?: WorkerObservabilityDeps,
  ) {}

  async runForever(abortSignal: AbortSignal): Promise<void> {
    if (this.queueUrl === "") {
      throw new Error("SQS_QUEUE_URL is not set");
    }
    while (!abortSignal.aborted) {
      const resp = await this.client.send(
        new ReceiveMessageCommand({
          QueueUrl: this.queueUrl,
          WaitTimeSeconds: this.options.waitTimeSeconds,
          MaxNumberOfMessages: this.options.maxNumberOfMessages,
          VisibilityTimeout: this.options.visibilityTimeoutSeconds,
        }),
      );
      const messages = resp.Messages ?? [];
      for (const m of messages) {
        if (!m.Body || !m.ReceiptHandle) continue;
        let parsed: WebhookEventMessage;
        try {
          parsed = JSON.parse(m.Body) as WebhookEventMessage;
        } catch (e) {
          this.logger.error("poison message: invalid JSON", { error: String(e) });
          // TODO: DLQ policy — do not delete; or send to DLQ after policy
          continue;
        }
        try {
          const run = () => this.processMessage.execute(parsed);
          const result = this.workerObservability
            ? await runWithWorkerMessageObservability(this.workerObservability, parsed, run)
            : await run();
          if (result.shouldDeleteFromQueue) {
            await this.client.send(
              new DeleteMessageCommand({
                QueueUrl: this.queueUrl,
                ReceiptHandle: m.ReceiptHandle,
              }),
            );
          }
        } catch (e) {
          this.logger.error("worker handler failed", { error: String(e) });
          // TODO: do not delete — visibility timeout retry
        }
      }
    }
  }
}
