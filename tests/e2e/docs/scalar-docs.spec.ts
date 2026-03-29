// # tests/e2e/docs/scalar-docs.spec.ts
import request from "supertest";
import { buildTestHttpApp } from "@tests/helpers/factories/test-http-app";

describe("Scalar API docs", () => {
  it("serves interactive docs at GET /docs", async () => {
    const { app } = buildTestHttpApp();
    const res = await request(app).get("/docs");
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/text\/html/);
    expect(res.text).toContain("scalar");
  });

  it("serves raw OpenAPI at GET /docs/openapi.yaml", async () => {
    const { app } = buildTestHttpApp();
    const res = await request(app).get("/docs/openapi.yaml");
    expect(res.status).toBe(200);
    expect(res.text).toContain("openapi:");
    expect(res.text).toContain("/webhooks/{source}");
  });
});
