// # tests/helpers/factories/sample-webhook-route.ts
import type { WebhookRouteConfiguration } from "@domain/entities";

export function sampleWebhookRoute(overrides: Partial<WebhookRouteConfiguration> = {}): WebhookRouteConfiguration {
  const now = new Date().toISOString();
  return {
    id: "route-1",
    name: "Test route",
    source: "stripe",
    eventType: "invoice.paid",
    destinationUrl: "https://example.com/hook",
    method: "POST",
    isActive: true,
    transformationRules: { amount: "payload.amount" },
    inboundVerification: { type: "none" },
    destinationAuth: { type: "none" },
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}
