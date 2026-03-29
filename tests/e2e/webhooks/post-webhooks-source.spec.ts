// # tests/e2e/webhooks/post-webhooks-source.spec.ts
import request from "supertest";
import { buildTestHttpApp } from "@tests/helpers/factories/test-http-app";
import { sampleWebhookRoute } from "@tests/helpers/factories/sample-webhook-route";

describe("POST /webhooks/:source", () => {
  it("returns 400 for invalid JSON", async () => {
    const { app } = buildTestHttpApp();
    const res = await request(app)
      .post("/webhooks/stripe")
      .set("Content-Type", "application/json")
      .send("not-json");
    expect(res.status).toBe(400);
  });

  it("returns 422 when no route matches", async () => {
    const { app } = buildTestHttpApp();
    const res = await request(app)
      .post("/webhooks/stripe")
      .send({ eventType: "unknown", payload: {} });
    expect(res.status).toBe(422);
    expect(res.body.error?.code).toBe("NO_MATCHING_ROUTE");
  });

  it("returns 202 and enqueues when route exists", async () => {
    const { app, core } = buildTestHttpApp();
    core.routes.seed(
      sampleWebhookRoute({
        source: "stripe",
        eventType: "invoice.paid",
        inboundVerification: { type: "none" },
      }),
    );

    const res = await request(app)
      .post("/webhooks/stripe")
      .send({ eventType: "invoice.paid", payload: { id: "in_1" } });

    expect(res.status).toBe(202);
    expect(res.body.eventId).toBeDefined();
    expect(core.queueProducer.messages).toHaveLength(1);
  });
});
