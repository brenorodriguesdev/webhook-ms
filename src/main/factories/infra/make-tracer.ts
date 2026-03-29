// # src/main/factories/infra/make-tracer.ts
import type { Tracer } from "@domain/contracts";
import { createTracerFacade } from "@infra/observability/otel";
import type { RuntimeConfig } from "@main/config/runtime-config";

export function makeTracer(config: RuntimeConfig): Tracer {
  return createTracerFacade(config.otelServiceName);
}
