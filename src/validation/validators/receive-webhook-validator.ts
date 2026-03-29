// # src/validation/validators/receive-webhook-validator.ts
import type { ValidationResult } from "@validation/validation-result";
import { receiveWebhookBodySchemaId } from "@validation/contracts/receive-webhook-body.contract";

export type ReceiveWebhookBody = {
  readonly eventType: string;
  readonly payload: Record<string, unknown>;
};

/** TODO: AJV — wire `receiveWebhookBodySchemaId` */
export function validateReceiveWebhookBody(_value: unknown): ValidationResult<ReceiveWebhookBody> {
  void _value;
  void receiveWebhookBodySchemaId;
  return { ok: false, errors: ["validator not wired"] };
}
