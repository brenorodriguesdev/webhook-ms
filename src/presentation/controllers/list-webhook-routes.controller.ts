import type { Request, Response } from "express";
import type { ListWebhookRoutesUseCase } from "@application/use-cases/list-webhook-routes";

export class ListWebhookRoutesController {
  constructor(private readonly useCase: ListWebhookRoutesUseCase) {}

  async handle(req: Request, res: Response): Promise<void> {
    const page = req.query.page ? Number(req.query.page) : 1;
    const pageSize = req.query.pageSize ? Number(req.query.pageSize) : 20;
    const filter = {
      source: req.query.source as string | undefined,
      eventType: req.query.eventType as string | undefined,
      isActive:
        req.query.isActive === undefined
          ? undefined
          : req.query.isActive === "true"
            ? true
            : req.query.isActive === "false"
              ? false
              : undefined,
    };
    const result = await this.useCase.execute({
      filter,
      page: Number.isFinite(page) && page > 0 ? page : 1,
      pageSize: Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 20,
    });
    res.status(200).json(result);
  }
}
