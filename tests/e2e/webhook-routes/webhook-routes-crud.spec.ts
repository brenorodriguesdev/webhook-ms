// # tests/e2e/webhook-routes/webhook-routes-crud.spec.ts
import request from "supertest";
import type { WebhookRouteConfiguration } from "@domain/entities";
import { buildTestHttpApp } from "@tests/helpers/factories/test-http-app";
import { sampleWebhookRoute } from "@tests/helpers/factories/sample-webhook-route";

const createBody = {
  name: "New",
  source: "stripe",
  eventType: "charge.succeeded",
  destinationUrl: "https://example.com/hook",
  method: "POST",
  isActive: true,
  transformationRules: {},
  inboundVerification: { type: "none" as const },
  destinationAuth: { type: "none" as const },
} satisfies Omit<WebhookRouteConfiguration, "id" | "createdAt" | "updatedAt">;

describe("Webhook routes CRUD", () => {
  it("POST /webhook-routes creates a route", async () => {
    const { app, core } = buildTestHttpApp();
    const res = await request(app).post("/webhook-routes").send(createBody);
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect((await core.routes.findById(res.body.id))?.source).toBe("stripe");
  });

  it("GET /webhook-routes lists routes", async () => {
    const { app, core } = buildTestHttpApp();
    core.routes.seed(sampleWebhookRoute({ id: "r1", source: "a" }));
    const res = await request(app).get("/webhook-routes");
    expect(res.status).toBe(200);
    expect(res.body.total).toBeGreaterThanOrEqual(1);
  });

  it("GET /webhook-routes/:id returns a route", async () => {
    const { app, core } = buildTestHttpApp();
    const created = await core.routes.create(createBody);
    const res = await request(app).get(`/webhook-routes/${created.id}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(created.id);
  });

  it("PUT /webhook-routes/:id updates a route", async () => {
    const { app, core } = buildTestHttpApp();
    const created = await core.routes.create(createBody);
    const res = await request(app)
      .put(`/webhook-routes/${created.id}`)
      .send({ ...created, name: "Updated" });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Updated");
  });

  it("DELETE /webhook-routes/:id removes a route", async () => {
    const { app, core } = buildTestHttpApp();
    const created = await core.routes.create(createBody);
    const res = await request(app).delete(`/webhook-routes/${created.id}`);
    expect(res.status).toBe(204);
    expect(await core.routes.findById(created.id)).toBeNull();
  });
});
