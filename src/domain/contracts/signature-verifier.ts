import type { InboundVerificationStrategy } from "@domain/entities/inbound-verification-strategy";

export type SignatureVerificationInput = {
  readonly strategy: InboundVerificationStrategy;
  /** Raw HTTP body bytes as received (for HMAC over raw body). */
  readonly rawBody: Buffer;
  readonly headers: Readonly<Record<string, string>>;
};

/** Verifies inbound payload authenticity per route configuration. */
export interface SignatureVerifier {
  verify(input: SignatureVerificationInput): Promise<void>;
}
