// # src/infra/observability/opentelemetry-tracer.ts
import { context, trace } from "@opentelemetry/api";
import type {
  Span as DomainSpan,
  SpanAttributes,
  TraceContext,
  Tracer as DomainTracer,
} from "@domain/contracts";

/**
 * Domain `Tracer` port backed by the global OpenTelemetry tracer provider.
 */
export class OpenTelemetryTracerAdapter implements DomainTracer {
  constructor(private readonly scopeName: string) {}

  startSpan(name: string, attributes?: SpanAttributes): DomainSpan {
    const t = trace.getTracer(this.scopeName);
    const span = t.startSpan(name, attributes ? { attributes } : undefined);
    return {
      setAttribute(key: string, value: string | number | boolean): void {
        span.setAttribute(key, value);
      },
      end(): void {
        span.end();
      },
    };
  }

  getTraceContext(): TraceContext | undefined {
    const sc = trace.getSpanContext(context.active());
    if (!sc?.traceId) return undefined;
    return { traceId: sc.traceId };
  }
}
