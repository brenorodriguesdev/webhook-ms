import type { Request, Response } from "express";
import type { DeleteWebhookRouteUseCase } from "@application/use-cases/delete-webhook-route";

export class DeleteWebhookRouteController {
  constructor(private readonly useCase: DeleteWebhookRouteUseCase) {}

  async handle(req: Request, res: Response): Promise<void> {
    const id = req.params.id;
    const deleted = await this.useCase.execute(id);
    if (!deleted) {
      res.status(404).json({
        error: { code: "NOT_FOUND", message: "Route configuration not found" },
      });
      return;
    }
    res.status(204).send();
  }
}
