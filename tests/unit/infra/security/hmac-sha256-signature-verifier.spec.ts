// # tests/unit/infra/security/hmac-sha256-signature-verifier.spec.ts
import { createHmac } from "node:crypto";
import { HmacSha256SignatureVerifier } from "@infra/security/hmac-sha256-signature-verifier";
import { InvalidSignatureError } from "@domain/errors";

describe("HmacSha256SignatureVerifier", () => {
  const verifier = new HmacSha256SignatureVerifier();

  beforeEach(() => {
    process.env.TEST_HMAC_SECRET = "super-secret";
  });

  afterEach(() => {
    delete process.env.TEST_HMAC_SECRET;
  });

  it("accepts a valid base64 HMAC over the raw body", async () => {
    const rawBody = Buffer.from('{"x":1}', "utf8");
    const expected = createHmac("sha256", "super-secret").update(rawBody).digest("base64");
    await expect(
      verifier.verify({
        strategy: { type: "hmac_sha256", headerName: "X-Signature", secretRef: "TEST_HMAC_SECRET" },
        rawBody,
        headers: { "x-signature": expected },
      }),
    ).resolves.toBeUndefined();
  });

  it("throws when signature header is missing", async () => {
    await expect(
      verifier.verify({
        strategy: { type: "hmac_sha256", headerName: "X-Signature", secretRef: "TEST_HMAC_SECRET" },
        rawBody: Buffer.from("a"),
        headers: {},
      }),
    ).rejects.toBeInstanceOf(InvalidSignatureError);
  });
});
