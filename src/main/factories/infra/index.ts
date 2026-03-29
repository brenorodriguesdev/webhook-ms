// # src/main/factories/infra/index.ts
export type { CoreAdapters } from "./core-adapters.types";
export { composeCoreAdapters } from "./compose-core-adapters";
export { makeDynamoDbDocumentClient } from "./make-dynamodb-document-client";
export { makeHttpDelegationClient } from "./make-http-delegation-client";
export { makeHmacSha256Verifier } from "./make-hmac-sha256-verifier";
export { makeLogger } from "./make-logger";
export { makeMetrics } from "./make-metrics";
export { makeSqsClient } from "./make-sqs-client";
export { makeSqsConsumer } from "./make-sqs-consumer";
export { makeSqsProducer } from "./make-sqs-producer";
export { makeTracer } from "./make-tracer";
export { makeWebhookRouteRepository } from "./make-webhook-route-repository";
