/** SQS message body (schemaVersion 1) — see contracts/message/webhook-event-message.schema.json */
export type WebhookEventMessage = {
  readonly schemaVersion: "1";
  readonly eventId: string;
  readonly source: string;
  readonly eventType: string;
  readonly receivedAt: string;
  readonly traceId: string;
  readonly routeConfigurationId: string;
  readonly payload: Record<string, unknown>;
};
