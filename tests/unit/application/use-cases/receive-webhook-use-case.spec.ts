// # tests/unit/application/use-cases/receive-webhook-use-case.spec.ts
import { ReceiveWebhookUseCase } from "@application/use-cases/receive-webhook.use-case";
import { RouteNotFoundError } from "@domain/errors";
import { createTracerFacade } from "@infra/observability/otel";
import { StructuredLogger } from "@infra/observability/structured-logger";
import { HmacSha256SignatureVerifier } from "@infra/security/hmac-sha256-signature-verifier";
import { InMemoryWebhookRouteRepository } from "@tests/helpers/fakes/in-memory-webhook-route-repository";
import { MockQueueProducer } from "@tests/helpers/mocks/mock-queue-producer";
import { RecordingMetrics } from "@tests/helpers/metrics/recording-metrics";
import { sampleWebhookRoute } from "@tests/helpers/factories/sample-webhook-route";

describe("ReceiveWebhookUseCase", () => {
  it("enqueues when a matching active route exists and verification is none", async () => {
    const routes = new InMemoryWebhookRouteRepository();
    routes.seed(sampleWebhookRoute({ source: "s", eventType: "e", inboundVerification: { type: "none" } }));
    const queue = new MockQueueProducer();
    const uc = new ReceiveWebhookUseCase(
      routes,
      new HmacSha256SignatureVerifier(),
      queue,
      new StructuredLogger({ service: "test" }),
      new RecordingMetrics(),
      createTracerFacade("test"),
    );

    const result = await uc.execute({
      source: "s",
      eventType: "e",
      rawBody: Buffer.from("{}"),
      headers: {},
      payload: { a: 1 },
    });

    expect(result.eventId).toBeDefined();
    expect(queue.messages).toHaveLength(1);
    expect(queue.messages[0]?.schemaVersion).toBe("1");
  });

  it("throws RouteNotFoundError when no route matches", async () => {
    const routes = new InMemoryWebhookRouteRepository();
    const uc = new ReceiveWebhookUseCase(
      routes,
      new HmacSha256SignatureVerifier(),
      new MockQueueProducer(),
      new StructuredLogger({ service: "test" }),
      new RecordingMetrics(),
      createTracerFacade("test"),
    );

    await expect(
      uc.execute({
        source: "x",
        eventType: "y",
        rawBody: Buffer.from("{}"),
        headers: {},
        payload: {},
      }),
    ).rejects.toBeInstanceOf(RouteNotFoundError);
  });
});
