import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

export type DynamoDocumentClientOptions = {
  readonly region: string;
  readonly endpoint?: string;
};

/**
 * Shared DocumentClient for DynamoDB access.
 * TODO: inject custom credentials provider for IRSA / instance role when not running locally.
 */
export function createDynamoDocumentClient(
  options: DynamoDocumentClientOptions,
): DynamoDBDocumentClient {
  const ddb = new DynamoDBClient({
    region: options.region,
    ...(options.endpoint ? { endpoint: options.endpoint } : {}),
  });
  return DynamoDBDocumentClient.from(ddb, {
    marshallOptions: { removeUndefinedValues: true },
  });
}
