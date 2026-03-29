import { bootstrapOpenTelemetry } from "@infra/observability/otel";
import type { RuntimeConfig } from "@main/config/runtime-config";
import type { CoreAdapters } from "./core-adapters.types";
import { makeDynamoDbDocumentClient } from "./make-dynamodb-document-client";
import { makeHttpDelegationClient } from "./make-http-delegation-client";
import { makeHmacSha256Verifier } from "./make-hmac-sha256-verifier";
import { makeLogger } from "./make-logger";
import { makeMetrics } from "./make-metrics";
import { makeSqsClient } from "./make-sqs-client";
import { makeSqsProducer } from "./make-sqs-producer";
import { makeTracer } from "./make-tracer";
import { makeWebhookRouteRepository } from "./make-webhook-route-repository";

export type { CoreAdapters } from "./core-adapters.types";

export function composeCoreAdapters(config: RuntimeConfig): CoreAdapters {
  bootstrapOpenTelemetry(config.otelServiceName, config.otelExporterOtlpEndpoint);

  const logger = makeLogger(config);
  const metrics = makeMetrics();
  const tracer = makeTracer(config);
  const docClient = makeDynamoDbDocumentClient(config);
  const routes = makeWebhookRouteRepository(docClient, config);
  const sqsClient = makeSqsClient(config);
  const queueProducer = makeSqsProducer(sqsClient, config);
  const signatureVerifier = makeHmacSha256Verifier();
  const outboundHttp = makeHttpDelegationClient();

  return {
    logger,
    metrics,
    tracer,
    routes,
    queueProducer,
    sqsClient,
    signatureVerifier,
    outboundHttp,
  };
}
