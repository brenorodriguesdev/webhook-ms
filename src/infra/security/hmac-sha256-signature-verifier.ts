import { createHmac, timingSafeEqual } from "node:crypto";
import type {
  SignatureVerificationInput,
  SignatureVerifier,
} from "@domain/contracts";
import { InvalidSignatureError } from "@domain/errors";

function headerValue(
  headers: Readonly<Record<string, string>>,
  name: string,
): string | undefined {
  const lower = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === lower) return v;
  }
  return undefined;
}

/**
 * HMAC-SHA256 over raw body; TODO: document encoding (base64 vs hex) per deployment.
 */
export class HmacSha256SignatureVerifier implements SignatureVerifier {
  async verify(input: SignatureVerificationInput): Promise<void> {
    const { strategy, rawBody, headers } = input;
    if (strategy.type === "none") return;
    if (strategy.type !== "hmac_sha256") {
      throw new Error(`Unsupported verification strategy: ${(strategy as { type: string }).type}`);
    }
    const secret = process.env[strategy.secretRef];
    if (!secret) {
      throw new InvalidSignatureError("Verification secret not configured");
    }
    const headerSig = headerValue(headers, strategy.headerName);
    if (!headerSig) {
      throw new InvalidSignatureError("Missing signature header");
    }
    const expected = createHmac("sha256", secret).update(rawBody).digest();
    // TODO: decode headerSig from base64/hex per source; compare safely
    let provided: Buffer;
    try {
      provided = Buffer.from(headerSig, "base64");
    } catch {
      throw new InvalidSignatureError("Invalid signature encoding");
    }
    if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
      throw new InvalidSignatureError("Signature mismatch");
    }
  }
}
