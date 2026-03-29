// # src/main/config/openapi-path.ts
import { existsSync, readFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";

/** Default path relative to `process.cwd()` (repository root). */
export const DEFAULT_OPENAPI_RELATIVE = join("contracts", "http", "openapi.yaml");

/**
 * Resolves the OpenAPI document path. Override with `OPENAPI_SPEC_PATH` (absolute or cwd-relative).
 */
export function resolveOpenApiSpecPath(): string {
  const override = process.env.OPENAPI_SPEC_PATH?.trim();
  if (override) {
    if (isAbsolute(override)) return override;
    return join(process.cwd(), override);
  }
  return join(process.cwd(), DEFAULT_OPENAPI_RELATIVE);
}

/** Loads the canonical OpenAPI YAML (single source of truth for Scalar and `/openapi.yaml`). */
export function loadOpenApiSpecContent(): string {
  const path = resolveOpenApiSpecPath();
  if (!existsSync(path)) {
    throw new Error(
      `OpenAPI spec not found at ${path}. Run from the repo root, copy contracts/ into the image, or set OPENAPI_SPEC_PATH.`,
    );
  }
  return readFileSync(path, "utf8");
}
