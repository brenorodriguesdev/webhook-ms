// # src/infra/observability/otel-bootstrap.ts
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { Resource } from "@opentelemetry/resources";
import { ATTR_SERVICE_NAME } from "@opentelemetry/semantic-conventions";
import { BatchSpanProcessor } from "@opentelemetry/sdk-trace-base";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";

let provider: NodeTracerProvider | undefined;

function normalizeOtlpTracesUrl(endpoint: string): string {
  const trimmed = endpoint.replace(/\/$/, "");
  if (trimmed.endsWith("/v1/traces")) return trimmed;
  return `${trimmed}/v1/traces`;
}

/**
 * Registers a Node tracer provider with optional OTLP HTTP exporter.
 * Safe to call once per process; subsequent calls are ignored.
 */
export function registerNodeTracerProvider(serviceName: string, otlpEndpoint?: string): void {
  if (provider) return;

  const resource = new Resource({
    [ATTR_SERVICE_NAME]: serviceName,
  });

  provider = new NodeTracerProvider({ resource });

  if (otlpEndpoint) {
    const exporter = new OTLPTraceExporter({
      url: normalizeOtlpTracesUrl(otlpEndpoint),
    });
    provider.addSpanProcessor(new BatchSpanProcessor(exporter));
  }

  provider.register();
}

export function shutdownTracerProvider(): Promise<void> {
  return provider?.shutdown() ?? Promise.resolve();
}
