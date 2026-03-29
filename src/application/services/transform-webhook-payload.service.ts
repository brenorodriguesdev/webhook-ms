import type { Logger } from "@domain/contracts";
import type { TransformationRules, WebhookEventMessage } from "@domain/entities";

export type TransformWebhookPayloadInput = {
  readonly message: WebhookEventMessage;
  readonly rules: TransformationRules;
};

/** V1: dot-path mapping from transformation root (payload + metadata). */
export class TransformWebhookPayloadService {
  constructor(private readonly logger: Logger) {}

  execute(_input: TransformWebhookPayloadInput): Record<string, unknown> {
    void _input;
    this.logger.debug("transform webhook payload (scaffold)");
    throw new Error("TransformWebhookPayloadService not implemented");
  }
}
