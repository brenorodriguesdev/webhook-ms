// # tests/unit/infra/observability/worker-observability.spec.ts
import { runWithWorkerMessageObservability } from "@infra/observability/worker-observability";
import { createTracerFacade } from "@infra/observability/otel";
import { StructuredLogger } from "@infra/observability/structured-logger";
import { RecordingMetrics } from "@tests/helpers/metrics/recording-metrics";

describe("runWithWorkerMessageObservability", () => {
  it("records success metrics when handler succeeds", async () => {
    const metrics = new RecordingMetrics();
    const message = {
      schemaVersion: "1" as const,
      eventId: "e1",
      source: "s",
      eventType: "e",
      receivedAt: "t",
      traceId: "tr",
      routeConfigurationId: "r1",
      payload: {},
    };

    const result = await runWithWorkerMessageObservability(
      {
        serviceName: "test",
        tracer: createTracerFacade("test"),
        logger: new StructuredLogger({ service: "test" }),
        metrics,
      },
      message,
      async () => ({ success: true, shouldDeleteFromQueue: true }),
    );

    expect(result.success).toBe(true);
    expect(metrics.events.some((e) => e.name === "webhook.worker.messages.success")).toBe(true);
  });
});
