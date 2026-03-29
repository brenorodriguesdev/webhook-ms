import "express-serve-static-core";

declare module "express-serve-static-core" {
  interface Request {
    /** Set by raw-body middleware for HMAC verification over raw bytes. */
    rawBody?: Buffer;
    /** Correlation id (generated or from `x-request-id`). */
    requestId?: string;
    /** Trace correlation id (generated or from `x-trace-id`). */
    traceId?: string;
  }
}
