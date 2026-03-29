import type { Logger, Metrics, WebhookRouteRepository } from "@domain/contracts";

export class DeleteWebhookRouteUseCase {
  constructor(
    private readonly routes: WebhookRouteRepository,
    private readonly logger: Logger,
    private readonly metrics: Metrics,
  ) {}

  async execute(id: string): Promise<boolean> {
    this.logger.info("delete webhook route (scaffold)", { id });
    this.metrics.increment("webhook.routes.mutations");
    return this.routes.deleteById(id);
  }
}
