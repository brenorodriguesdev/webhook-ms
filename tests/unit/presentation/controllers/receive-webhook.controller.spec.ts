// # tests/unit/presentation/controllers/receive-webhook.controller.spec.ts
import type { ReceiveWebhookUseCase } from "@application/use-cases/receive-webhook.use-case";
import type { ReceiveWebhookResult } from "@application/use-cases/receive-webhook.use-case";
import { ReceiveWebhookController } from "@presentation/controllers/receive-webhook.controller";
import { describe, expect, it, jest } from "@jest/globals";
import type { Request, Response } from "express";

describe("ReceiveWebhookController", () => {
  it("returns 400 when JSON body is invalid", async () => {
    const uc = {
      execute: jest.fn(),
    };
    const c = new ReceiveWebhookController(uc as never);
    const req = {
      params: { source: "stripe" },
      rawBody: Buffer.from("not-json"),
      headers: {},
      header: () => undefined,
    } as unknown as Request;
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    } as unknown as Response;

    await c.handle(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(uc.execute).not.toHaveBeenCalled();
  });

  it("returns 202 when use case succeeds", async () => {
    const result: ReceiveWebhookResult = {
      eventId: "e1",
      traceId: "t1",
      receivedAt: "now",
    };
    const execute = jest.fn() as jest.MockedFunction<ReceiveWebhookUseCase["execute"]>;
    execute.mockResolvedValue(result);
    const uc = { execute };
    const c = new ReceiveWebhookController(uc as unknown as ReceiveWebhookUseCase);
    const body = Buffer.from(JSON.stringify({ eventType: "x", payload: { a: 1 } }));
    const req = {
      params: { source: "stripe" },
      rawBody: body,
      headers: {},
      header: () => undefined,
    } as unknown as Request;
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    } as unknown as Response;

    await c.handle(req, res);

    expect(res.status).toHaveBeenCalledWith(202);
    expect(res.json).toHaveBeenCalledWith(result);
  });
});
