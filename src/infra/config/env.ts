/**
 * Typed environment for API and worker processes.
 *
 * Terraform (future) is expected to provision SQS, DynamoDB table, IAM roles
 * and to inject queue URL, table name, and region via task/environment configuration.
 * Secrets should move to SSM / Secrets Manager references rather than raw values in env.
 */
export type AppEnv = {
  readonly nodeEnv: string;
  readonly port: number;
  readonly awsRegion: string;
  /** Optional LocalStack / custom endpoint (e.g. `http://localstack:4566`). */
  readonly awsEndpointUrl?: string;
  readonly sqsQueueUrl: string;
  /** DynamoDB table storing `WebhookRouteConfiguration` items (Terraform-managed in production). */
  readonly webhookRoutesTableName: string;
  readonly otelServiceName: string;
  readonly otelExporterOtlpEndpoint?: string;
};

function optional(name: string): string | undefined {
  const v = process.env[name];
  return v === "" ? undefined : v;
}

export function loadApiEnv(): AppEnv {
  // TODO: validate with zod; extend with IAM role session / AWS Web Identity as needed
  return {
    nodeEnv: process.env.NODE_ENV ?? "development",
    port: Number.parseInt(process.env.PORT ?? "3000", 10),
    awsRegion: optional("AWS_REGION") ?? "us-east-1",
    awsEndpointUrl: optional("AWS_ENDPOINT_URL"),
    sqsQueueUrl: optional("SQS_QUEUE_URL") ?? "",
    webhookRoutesTableName: optional("WEBHOOK_ROUTES_TABLE_NAME") ?? "",
    otelServiceName: process.env.OTEL_SERVICE_NAME ?? "webhook-ms-api",
    otelExporterOtlpEndpoint: optional("OTEL_EXPORTER_OTLP_ENDPOINT"),
  };
}

export function loadWorkerEnv(): AppEnv {
  return {
    nodeEnv: process.env.NODE_ENV ?? "development",
    port: 0,
    awsRegion: optional("AWS_REGION") ?? "us-east-1",
    awsEndpointUrl: optional("AWS_ENDPOINT_URL"),
    sqsQueueUrl: optional("SQS_QUEUE_URL") ?? "",
    webhookRoutesTableName: optional("WEBHOOK_ROUTES_TABLE_NAME") ?? "",
    otelServiceName: process.env.OTEL_SERVICE_NAME ?? "webhook-ms-worker",
    otelExporterOtlpEndpoint: optional("OTEL_EXPORTER_OTLP_ENDPOINT"),
  };
}
