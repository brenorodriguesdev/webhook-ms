import type { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import type { WebhookRouteRepository } from "@domain/contracts";
import { DynamoDbWebhookRouteRepository } from "@infra/db/dynamodb/dynamo-db-webhook-route-repository";
import type { RuntimeConfig } from "@main/config/runtime-config";

export function makeWebhookRouteRepository(
  docClient: DynamoDBDocumentClient,
  config: RuntimeConfig,
): WebhookRouteRepository {
  const table = config.webhookRoutesTableName || "webhook-routes";
  return new DynamoDbWebhookRouteRepository(docClient, table);
}
