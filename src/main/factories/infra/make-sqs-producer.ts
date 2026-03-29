import type { SQSClient } from "@aws-sdk/client-sqs";
import type { QueueProducer } from "@domain/contracts";
import { SqsQueueProducer } from "@infra/queue/sqs-queue-producer";
import type { RuntimeConfig } from "@main/config/runtime-config";

export function makeSqsProducer(client: SQSClient, config: RuntimeConfig): QueueProducer {
  return new SqsQueueProducer(client, config.sqsQueueUrl);
}
