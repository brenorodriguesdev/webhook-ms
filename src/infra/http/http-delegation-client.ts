import type {
  OutboundHttpClient,
  OutboundHttpRequest,
  OutboundHttpResponse,
} from "@domain/contracts";
import type { DestinationAuthStrategy } from "@domain/entities";
import { buildDestinationAuthHeaders } from "@infra/http/destination-auth-headers";

/** Node `fetch` delegation client. TODO: timeouts, redirects, OTel spans. */
export class HttpDelegationClient implements OutboundHttpClient {
  async send(
    request: OutboundHttpRequest,
    auth: DestinationAuthStrategy,
  ): Promise<OutboundHttpResponse> {
    const authNotes = buildDestinationAuthHeaders(auth);
    const headers: Record<string, string> = {
      "content-type": "application/json",
      ...authNotes,
      ...Object.fromEntries(
        Object.entries(request.headers ?? {}).map(([k, v]) => [k.toLowerCase(), v]),
      ),
    };
    const res = await fetch(request.url, {
      method: request.method,
      headers,
      body: JSON.stringify(request.body),
    });
    const text = await res.text();
    const outHeaders: Record<string, string> = {};
    res.headers.forEach((v, k) => {
      outHeaders[k] = v;
    });
    return { statusCode: res.status, headers: outHeaders, bodyText: text };
  }
}
