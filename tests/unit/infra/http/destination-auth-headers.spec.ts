// # tests/unit/infra/http/destination-auth-headers.spec.ts
import { buildDestinationAuthHeaders, type EnvResolver } from "@infra/http/destination-auth-headers";

describe("buildDestinationAuthHeaders", () => {
  const resolveEnv: EnvResolver = (ref) =>
    ref === "MY_TOKEN" ? "tok" : ref === "HDR_VAL" ? "v" : "";

  it("returns bearer header when strategy is bearer_token", () => {
    expect(buildDestinationAuthHeaders({ type: "bearer_token", tokenRef: "MY_TOKEN" }, resolveEnv)).toEqual({
      Authorization: "Bearer tok",
    });
  });

  it("returns static header when strategy is static_header", () => {
    expect(
      buildDestinationAuthHeaders(
        { type: "static_header", headerName: "X-Custom", valueRef: "HDR_VAL" },
        resolveEnv,
      ),
    ).toEqual({ "X-Custom": "v" });
  });

  it("returns empty object for none", () => {
    expect(buildDestinationAuthHeaders({ type: "none" }, resolveEnv)).toEqual({});
  });
});
