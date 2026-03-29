import type { DestinationAuthStrategy } from "@domain/entities/destination-auth-strategy";

export type OutboundHttpRequest = {
  readonly url: string;
  readonly method: string;
  readonly headers?: Readonly<Record<string, string>>;
  readonly body: unknown;
};

export type OutboundHttpResponse = {
  readonly statusCode: number;
  readonly headers: Readonly<Record<string, string>>;
  readonly bodyText?: string;
};

/**
 * Delegates transformed payloads to destination URLs.
 * Implementations apply `DestinationAuthStrategy` without logging secrets.
 */
export interface OutboundHttpClient {
  send(
    request: OutboundHttpRequest,
    auth: DestinationAuthStrategy,
  ): Promise<OutboundHttpResponse>;
}
