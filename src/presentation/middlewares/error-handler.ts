import type { NextFunction, Request, Response } from "express";
import { InvalidSignatureError, RouteNotFoundError } from "@domain/errors";

/**
 * Maps domain errors to HTTP status + `{ error: { code, message, traceId? } }`.
 * TODO: full coverage per OpenAPI responses.
 */
export function errorHandlerMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  void _next;
  if (err instanceof RouteNotFoundError) {
    res.status(422).json({
      error: {
        code: err.code,
        message: err.message,
      },
    });
    return;
  }
  if (err instanceof InvalidSignatureError) {
    res.status(401).json({
      error: {
        code: err.code,
        message: err.message,
      },
    });
    return;
  }
  const message = err instanceof Error ? err.message : "Internal error";
  res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message,
    },
  });
}
