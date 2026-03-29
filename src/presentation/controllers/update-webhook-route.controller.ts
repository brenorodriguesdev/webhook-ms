import type { Request, Response } from "express";
import type { UpdateWebhookRouteUseCase } from "@application/use-cases/update-webhook-route";
import type { WebhookRouteConfiguration } from "@domain/entities";

export class UpdateWebhookRouteController {
  constructor(private readonly useCase: UpdateWebhookRouteUseCase) {}

  async handle(req: Request, res: Response): Promise<void> {
    const id = req.params.id;
    // TODO: @validation — validateUpdateWebhookRoute
    const body = { ...(req.body as WebhookRouteConfiguration), id };
    const updated = await this.useCase.execute(body);
    res.status(200).json(updated);
  }
}
