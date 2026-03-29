import type { SignatureVerifier } from "@domain/contracts";
import { HmacSha256SignatureVerifier } from "@infra/security/hmac-sha256-signature-verifier";

export function makeHmacSha256Verifier(): SignatureVerifier {
  return new HmacSha256SignatureVerifier();
}
