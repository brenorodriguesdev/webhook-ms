import type { Logger, Metrics, WebhookRouteRepository } from "@domain/contracts";
import type { WebhookRouteConfiguration } from "@domain/entities";

export type CreateWebhookRouteInput = Omit<
  WebhookRouteConfiguration,
  "id" | "createdAt" | "updatedAt"
>;

export class CreateWebhookRouteUseCase {
  constructor(
    private readonly routes: WebhookRouteRepository,
    private readonly logger: Logger,
    private readonly metrics: Metrics,
  ) {}

  async execute(input: CreateWebhookRouteInput): Promise<WebhookRouteConfiguration> {
    // TODO: enforce uniqueness (source, eventType) for active routes → 409 Conflict
    this.logger.info("create webhook route (scaffold)");
    this.metrics.increment("webhook.routes.mutations");
    return this.routes.create(input);
  }
}
