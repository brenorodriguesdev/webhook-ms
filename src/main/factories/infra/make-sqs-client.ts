import { SQSClient } from "@aws-sdk/client-sqs";
import type { RuntimeConfig } from "@main/config/runtime-config";

export function makeSqsClient(config: RuntimeConfig): SQSClient {
  return new SQSClient({
    region: config.awsRegion,
    ...(config.awsEndpointUrl ? { endpoint: config.awsEndpointUrl } : {}),
  });
}
