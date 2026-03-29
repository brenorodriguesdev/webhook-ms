import type { Metrics } from "@domain/contracts";
import { NoopMetrics } from "@infra/observability/metrics";

export function makeMetrics(): Metrics {
  return new NoopMetrics();
}
