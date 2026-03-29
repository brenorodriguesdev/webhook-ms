export class DelegationError extends Error {
  readonly code = "DELEGATION_FAILED" as const;

  constructor(
    message: string,
    readonly statusCode?: number,
    readonly cause?: unknown,
  ) {
    super(message);
    this.name = "DelegationError";
  }
}
