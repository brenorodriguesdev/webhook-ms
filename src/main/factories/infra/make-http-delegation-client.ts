import type { OutboundHttpClient } from "@domain/contracts";
import { HttpDelegationClient } from "@infra/http/http-delegation-client";

export function makeHttpDelegationClient(): OutboundHttpClient {
  return new HttpDelegationClient();
}
