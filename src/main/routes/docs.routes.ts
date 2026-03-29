// # src/main/routes/docs.routes.ts
import { apiReference } from "@scalar/express-api-reference";
import { loadOpenApiSpecContent } from "@main/config/openapi-path";
import { Router } from "express";

let cachedSpec: string | null = null;

function getSpec(): string {
  if (cachedSpec === null) {
    cachedSpec = loadOpenApiSpecContent();
  }
  return cachedSpec;
}

/**
 * Interactive API documentation (Scalar) plus raw OpenAPI YAML at `/docs/openapi.yaml`.
 * The OpenAPI file under `contracts/http/openapi.yaml` remains the single source of truth.
 */
export function registerApiDocsRoutes(): Router {
  const router = Router();

  router.get("/openapi.yaml", (_req, res) => {
    res.type("application/yaml; charset=utf-8").send(getSpec());
  });

  router.use(
    apiReference({
      _integration: "express",
      content: getSpec(),
      title: "webhook-ms API",
    }),
  );

  return router;
}
