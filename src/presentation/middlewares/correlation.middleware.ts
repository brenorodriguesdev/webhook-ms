// # src/presentation/middlewares/correlation.middleware.ts
import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

const HEADER_REQUEST_ID = "x-request-id";
const HEADER_TRACE_ID = "x-trace-id";

/**
 * Ensures request-scoped correlation ids exist on the request and response.
 */
export function createCorrelationMiddleware(): (
  req: Request,
  res: Response,
  next: NextFunction,
) => void {
  return (req, res, next) => {
    const requestId = req.get(HEADER_REQUEST_ID) ?? randomUUID();
    const traceId = req.get(HEADER_TRACE_ID) ?? randomUUID();
    req.requestId = requestId;
    req.traceId = traceId;
    res.setHeader(HEADER_REQUEST_ID, requestId);
    res.setHeader(HEADER_TRACE_ID, traceId);
    next();
  };
}
