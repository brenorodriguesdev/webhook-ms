import type { SQSClient } from "@aws-sdk/client-sqs";
import type {
  Logger,
  Metrics,
  OutboundHttpClient,
  QueueProducer,
  SignatureVerifier,
  Tracer,
  WebhookRouteRepository,
} from "@domain/contracts";

export type CoreAdapters = {
  readonly logger: Logger;
  readonly metrics: Metrics;
  readonly tracer: Tracer;
  readonly routes: WebhookRouteRepository;
  readonly queueProducer: QueueProducer;
  readonly sqsClient: SQSClient;
  readonly signatureVerifier: SignatureVerifier;
  readonly outboundHttp: OutboundHttpClient;
};
