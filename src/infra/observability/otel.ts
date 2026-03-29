// # src/infra/observability/otel.ts
import type { Tracer } from "@domain/contracts";
import { OpenTelemetryTracerAdapter } from "@infra/observability/opentelemetry-tracer";
import { registerNodeTracerProvider } from "@infra/observability/otel-bootstrap";

/**
 * Initializes OpenTelemetry tracing for Node. Idempotent.
 * When `OTEL_EXPORTER_OTLP_ENDPOINT` is unset, spans are still created but not exported.
 */
export function bootstrapOpenTelemetry(serviceName: string, otlpEndpoint?: string): void {
  registerNodeTracerProvider(serviceName, otlpEndpoint);
}

export function createTracerFacade(scopeName: string): Tracer {
  return new OpenTelemetryTracerAdapter(scopeName);
}
