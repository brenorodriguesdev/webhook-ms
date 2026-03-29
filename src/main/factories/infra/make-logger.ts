import type { Logger } from "@domain/contracts";
import { StructuredLogger } from "@infra/observability/structured-logger";
import type { RuntimeConfig } from "@main/config/runtime-config";

export function makeLogger(config: RuntimeConfig): Logger {
  return new StructuredLogger({ service: config.otelServiceName });
}
