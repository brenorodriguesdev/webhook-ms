// # src/main/factories/middlewares/http-observability.types.ts
import type { Logger, Metrics, Tracer } from "@domain/contracts";

export type HttpObservabilityDeps = {
  readonly logger: Logger;
  readonly metrics: Metrics;
  readonly tracer: Tracer;
  readonly serviceName: string;
};
