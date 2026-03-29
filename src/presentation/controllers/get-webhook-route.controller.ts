import type { Request, Response } from "express";
import type { GetWebhookRouteUseCase } from "@application/use-cases/get-webhook-route";

export class GetWebhookRouteController {
  constructor(private readonly useCase: GetWebhookRouteUseCase) {}

  async handle(req: Request, res: Response): Promise<void> {
    const id = req.params.id;
    const route = await this.useCase.execute(id);
    if (!route) {
      res.status(404).json({
        error: { code: "NOT_FOUND", message: "Route configuration not found" },
      });
      return;
    }
    res.status(200).json(route);
  }
}
