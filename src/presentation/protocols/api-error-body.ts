/** Aligns with contracts/http OpenAPI `ErrorEnvelope` shape. */
export type ApiErrorBody = {
  readonly error: {
    readonly code: string;
    readonly message: string;
    readonly traceId?: string;
  };
};
