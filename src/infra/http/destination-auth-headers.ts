// # src/infra/http/destination-auth-headers.ts
import type { DestinationAuthStrategy } from "@domain/entities";

export type EnvResolver = (ref: string) => string;

const defaultEnvResolver: EnvResolver = (ref) => process.env[ref] ?? "";

/**
 * Builds outbound Authorization / custom headers for delegation without logging secret values.
 * `resolveEnv` is injectable for tests.
 */
export function buildDestinationAuthHeaders(
  auth: DestinationAuthStrategy,
  resolveEnv: EnvResolver = defaultEnvResolver,
): Record<string, string> {
  switch (auth.type) {
    case "none":
      return {};
    case "bearer_token":
      return { Authorization: `Bearer ${resolveEnv(auth.tokenRef)}` };
    case "static_header":
      return { [auth.headerName]: resolveEnv(auth.valueRef) };
    default:
      return assertNever(auth);
  }
}

function assertNever(_x: never): never {
  throw new Error("Unexpected destination auth strategy");
}
