import type { Logger, Metrics, OutboundHttpClient } from "@domain/contracts";
import type { DestinationAuthStrategy } from "@domain/entities";

export type DelegateWebhookEventInput = {
  readonly destinationUrl: string;
  readonly method: string;
  readonly auth: DestinationAuthStrategy;
  readonly body: unknown;
};

export type DelegateWebhookEventResult = {
  readonly statusCode: number;
};

export class DelegateWebhookEventService {
  constructor(
    private readonly http: OutboundHttpClient,
    private readonly logger: Logger,
    private readonly metrics: Metrics,
  ) {}

  async execute(_input: DelegateWebhookEventInput): Promise<DelegateWebhookEventResult> {
    void this.http;
    this.logger.info("delegate webhook event (scaffold)");
    this.metrics.increment("webhook.delegation.attempts.total");
    throw new Error("DelegateWebhookEventService not implemented");
  }
}
