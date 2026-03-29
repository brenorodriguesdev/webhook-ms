// # src/infra/observability/index.ts
export { NoopMetrics } from "./metrics";
export { OpenTelemetryTracerAdapter } from "./opentelemetry-tracer";
export { bootstrapOpenTelemetry, createTracerFacade } from "./otel";
export { registerNodeTracerProvider, shutdownTracerProvider } from "./otel-bootstrap";
export { StructuredLogger } from "./structured-logger";
export {
  runWithWorkerMessageObservability,
  type WorkerHandlerResult,
  type WorkerObservabilityDeps,
} from "./worker-observability";
