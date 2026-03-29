/** Raised when inbound HMAC (or future) verification fails. */
export class InvalidSignatureError extends Error {
  readonly code = "VERIFICATION_FAILED" as const;

  constructor(message: string) {
    super(message);
    this.name = "InvalidSignatureError";
  }
}
