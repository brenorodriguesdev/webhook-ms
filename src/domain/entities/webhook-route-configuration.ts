import type { DestinationAuthStrategy } from "./destination-auth-strategy";
import type { InboundVerificationStrategy } from "./inbound-verification-strategy";

/** V1: output property name → dot-path expression string. */
export type TransformationRules = Readonly<Record<string, string>>;

export type WebhookRouteConfiguration = {
  readonly id: string;
  readonly name: string;
  readonly source: string;
  readonly eventType: string;
  readonly destinationUrl: string;
  readonly method: string;
  readonly isActive: boolean;
  readonly description?: string;
  readonly transformationRules: TransformationRules;
  readonly inboundVerification: InboundVerificationStrategy;
  readonly destinationAuth: DestinationAuthStrategy;
  readonly createdAt: string;
  readonly updatedAt: string;
};
