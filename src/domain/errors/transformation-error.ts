export class TransformationError extends Error {
  readonly code = "TRANSFORMATION_FAILED" as const;

  constructor(
    message: string,
    readonly cause?: unknown,
  ) {
    super(message);
    this.name = "TransformationError";
  }
}
