import type { Logger, Metrics, WebhookRouteRepository } from "@domain/contracts";
import type { WebhookRouteConfiguration } from "@domain/entities";

export class UpdateWebhookRouteUseCase {
  constructor(
    private readonly routes: WebhookRouteRepository,
    private readonly logger: Logger,
    private readonly metrics: Metrics,
  ) {}

  async execute(route: WebhookRouteConfiguration): Promise<WebhookRouteConfiguration> {
    // TODO: load existing; validate id exists; enforce uniqueness; 404 if missing
    this.logger.info("update webhook route (scaffold)");
    this.metrics.increment("webhook.routes.mutations");
    return this.routes.update(route);
  }
}
