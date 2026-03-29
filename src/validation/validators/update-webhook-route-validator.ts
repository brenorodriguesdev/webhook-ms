// # src/validation/validators/update-webhook-route-validator.ts
import { updateWebhookRouteSchemaId } from "@validation/contracts/update-webhook-route.contract";

export type UpdateRouteValidationResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly errors: readonly string[] };

/** TODO: AJV — see `validation/contracts/update-webhook-route.contract.ts` */
export function validateUpdateWebhookRoute(_value: unknown): UpdateRouteValidationResult {
  void _value;
  void updateWebhookRouteSchemaId;
  return { ok: false, errors: ["validator not wired"] };
}
