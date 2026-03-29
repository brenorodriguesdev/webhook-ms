// # tests/unit/validation/validators/receive-webhook-validator.spec.ts
import { validateReceiveWebhookBody } from "@validation/validators/receive-webhook-validator";

describe("validateReceiveWebhookBody", () => {
  it("returns not ok while AJV is not wired", () => {
    const r = validateReceiveWebhookBody({ eventType: "x", payload: {} });
    expect(r.ok).toBe(false);
  });
});
