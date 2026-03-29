import type { SQSClient } from "@aws-sdk/client-sqs";
import type { ProcessWorkerMessageUseCase } from "@application/use-cases/process-worker-message";
import type { Logger } from "@domain/contracts";
import { SqsQueueConsumer } from "@infra/queue/sqs-queue-consumer";
import type { RuntimeConfig } from "@main/config/runtime-config";
import type { CoreAdapters } from "@main/factories/infra/core-adapters.types";

export function makeSqsConsumer(
  client: SQSClient,
  config: RuntimeConfig,
  processMessage: ProcessWorkerMessageUseCase,
  logger: Logger,
  core?: CoreAdapters,
): SqsQueueConsumer {
  const obs = core
    ? {
        serviceName: config.otelServiceName,
        tracer: core.tracer,
        logger: core.logger,
        metrics: core.metrics,
      }
    : undefined;
  return new SqsQueueConsumer(client, config.sqsQueueUrl, processMessage, logger, undefined, obs);
}
