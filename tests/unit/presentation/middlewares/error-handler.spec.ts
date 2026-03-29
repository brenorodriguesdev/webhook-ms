// # tests/unit/presentation/middlewares/error-handler.spec.ts
import type { Request, Response } from "express";
import { errorHandlerMiddleware } from "@presentation/middlewares/error-handler";
import { InvalidSignatureError, RouteNotFoundError } from "@domain/errors";

function mockRes(): Response {
  const res = {
    statusCode: 200,
    body: undefined as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
  };
  return res as unknown as Response;
}

describe("errorHandlerMiddleware", () => {
  it("maps RouteNotFoundError to 422", () => {
    const res = mockRes();
    errorHandlerMiddleware(
      new RouteNotFoundError("nope", "s", "e"),
      {} as Request,
      res,
      () => {},
    );
    expect(res.statusCode).toBe(422);
  });

  it("maps InvalidSignatureError to 401", () => {
    const res = mockRes();
    errorHandlerMiddleware(new InvalidSignatureError("bad"), {} as Request, res, () => {});
    expect(res.statusCode).toBe(401);
  });
});
