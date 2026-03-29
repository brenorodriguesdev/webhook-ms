/**
 * Inbound payload verification (authenticity / integrity). Not encryption.
 * Aligns with contracts: discriminated union on `type`.
 */
export type InboundVerificationStrategy =
  | InboundVerificationNone
  | InboundVerificationHmacSha256;

export type InboundVerificationNone = {
  readonly type: "none";
};

export type InboundVerificationHmacSha256 = {
  readonly type: "hmac_sha256";
  readonly headerName: string;
  /** Environment variable name holding the shared secret (not the value). */
  readonly secretRef: string;
};
