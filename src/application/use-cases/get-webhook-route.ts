import type { Logger, WebhookRouteRepository } from "@domain/contracts";
import type { WebhookRouteConfiguration } from "@domain/entities";

export class GetWebhookRouteUseCase {
  constructor(
    private readonly routes: WebhookRouteRepository,
    private readonly logger: Logger,
  ) {}

  async execute(id: string): Promise<WebhookRouteConfiguration | null> {
    this.logger.info("get webhook route (scaffold)", { id });
    return this.routes.findById(id);
  }
}
