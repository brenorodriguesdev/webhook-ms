// # src/validation/validators/create-webhook-route-validator.ts
import { createWebhookRouteSchemaPointer } from "@validation/contracts/create-webhook-route.contract";

export type CreateRouteValidationResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly errors: readonly string[] };

/** TODO: AJV — see `validation/contracts/create-webhook-route.contract.ts` */
export function validateCreateWebhookRoute(_value: unknown): CreateRouteValidationResult {
  void _value;
  void createWebhookRouteSchemaPointer;
  return { ok: false, errors: ["validator not wired"] };
}
