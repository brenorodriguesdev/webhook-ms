// # src/main/worker.ts
import { loadRuntimeConfig } from "@main/config/runtime-config";
import { composeCoreAdapters } from "@main/factories/infra/compose-core-adapters";
import { makeSqsConsumer } from "@main/factories/infra/make-sqs-consumer";
import { makeDelegateWebhookEventService } from "@main/factories/services/make-delegate-webhook-event-service";
import { makeTransformWebhookPayloadService } from "@main/factories/services/make-transform-webhook-payload-service";
import { makeProcessWorkerMessageUseCase } from "@main/factories/use-cases/make-process-worker-message-use-case";

async function main(): Promise<void> {
  const config = loadRuntimeConfig("worker");
  const core = composeCoreAdapters(config);
  const transform = makeTransformWebhookPayloadService(core);
  const delegate = makeDelegateWebhookEventService(core);
  const processWorkerMessage = makeProcessWorkerMessageUseCase(core, transform, delegate);
  const consumer = makeSqsConsumer(core.sqsClient, config, processWorkerMessage, core.logger, core);

  const controller = new AbortController();
  process.on("SIGINT", () => controller.abort());
  process.on("SIGTERM", () => controller.abort());

  core.logger.info("worker starting");
  await consumer.runForever(controller.signal);
}

void main().catch((err) => {
  console.error(err);
  process.exit(1);
});
