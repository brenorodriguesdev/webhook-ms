import type { Request, Response } from "express";
import type { ReceiveWebhookUseCase } from "@application/use-cases/receive-webhook.use-case";

export class ReceiveWebhookController {
  constructor(private readonly receiveWebhook: ReceiveWebhookUseCase) {}

  async handle(req: Request, res: Response): Promise<void> {
    const source = req.params.source;
    if (!source) {
      res.status(400).json({ error: { code: "BAD_REQUEST", message: "Missing source" } });
      return;
    }
    const rawBody = req.rawBody ?? Buffer.alloc(0);
    let body: { eventType?: string; payload?: Record<string, unknown> };
    try {
      body = JSON.parse(rawBody.toString("utf8")) as {
        eventType?: string;
        payload?: Record<string, unknown>;
      };
    } catch {
      res.status(400).json({ error: { code: "BAD_REQUEST", message: "Invalid JSON body" } });
      return;
    }
    // TODO: @validation — validateReceiveWebhookBody
    if (!body.eventType || typeof body.payload !== "object" || body.payload === null) {
      res.status(400).json({
        error: { code: "BAD_REQUEST", message: "Missing eventType or payload" },
      });
      return;
    }
    const result = await this.receiveWebhook.execute({
      source,
      rawBody,
      headers: flattenHeaders(req),
      eventType: body.eventType,
      payload: body.payload,
      traceId: req.header("x-trace-id") ?? undefined,
    });
    res.status(202).json({
      eventId: result.eventId,
      traceId: result.traceId,
      receivedAt: result.receivedAt,
    });
  }
}

function flattenHeaders(req: Request): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(req.headers)) {
    if (v === undefined) continue;
    out[k] = Array.isArray(v) ? v.join(",") : v;
  }
  return out;
}
