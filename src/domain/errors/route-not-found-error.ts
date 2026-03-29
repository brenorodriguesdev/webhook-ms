export class RouteNotFoundError extends Error {
  readonly code = "NO_MATCHING_ROUTE" as const;

  constructor(
    message: string,
    readonly source: string,
    readonly eventType: string,
  ) {
    super(message);
    this.name = "RouteNotFoundError";
  }
}
