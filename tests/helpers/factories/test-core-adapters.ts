// # tests/helpers/factories/test-core-adapters.ts
import type { SQSClient } from "@aws-sdk/client-sqs";
import type { CoreAdapters } from "@main/factories/infra/core-adapters.types";
import { createTracerFacade } from "@infra/observability/otel";
import { StructuredLogger } from "@infra/observability/structured-logger";
import { HmacSha256SignatureVerifier } from "@infra/security/hmac-sha256-signature-verifier";
import { HttpDelegationClient } from "@infra/http/http-delegation-client";
import { InMemoryWebhookRouteRepository } from "@tests/helpers/fakes/in-memory-webhook-route-repository";
import { MockQueueProducer } from "@tests/helpers/mocks/mock-queue-producer";
import { RecordingMetrics } from "@tests/helpers/metrics/recording-metrics";

export type TestCoreOptions = {
  readonly routes?: InMemoryWebhookRouteRepository;
  readonly queue?: MockQueueProducer;
};

export function buildTestCoreAdapters(options: TestCoreOptions = {}): CoreAdapters & {
  readonly routes: InMemoryWebhookRouteRepository;
  readonly queueProducer: MockQueueProducer;
} {
  const routes = options.routes ?? new InMemoryWebhookRouteRepository();
  const queueProducer = options.queue ?? new MockQueueProducer();
  return {
    logger: new StructuredLogger({ service: "webhook-ms-test" }),
    metrics: new RecordingMetrics(),
    tracer: createTracerFacade("webhook-ms-test"),
    routes,
    queueProducer,
    sqsClient: {} as SQSClient,
    signatureVerifier: new HmacSha256SignatureVerifier(),
    outboundHttp: new HttpDelegationClient(),
  };
}
