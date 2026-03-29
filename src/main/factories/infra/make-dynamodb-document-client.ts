import type { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { createDynamoDocumentClient } from "@infra/db/dynamodb/dynamodb-document-client";
import type { RuntimeConfig } from "@main/config/runtime-config";

export function makeDynamoDbDocumentClient(config: RuntimeConfig): DynamoDBDocumentClient {
  return createDynamoDocumentClient({
    region: config.awsRegion,
    endpoint: config.awsEndpointUrl,
  });
}
