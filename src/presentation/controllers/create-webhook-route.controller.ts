import type { Request, Response } from "express";
import type { CreateWebhookRouteUseCase } from "@application/use-cases/create-webhook-route";

export class CreateWebhookRouteController {
  constructor(private readonly useCase: CreateWebhookRouteUseCase) {}

  async handle(req: Request, res: Response): Promise<void> {
    // TODO: @validation — validateCreateWebhookRoute
    const created = await this.useCase.execute(req.body);
    res.status(201).json(created);
  }
}
