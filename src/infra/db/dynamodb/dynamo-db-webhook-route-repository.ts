// # src/infra/db/dynamodb/dynamo-db-webhook-route-repository.ts
import { randomUUID } from "node:crypto";
import { ConditionalCheckFailedException } from "@aws-sdk/client-dynamodb";
import type { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import {
  DeleteCommand,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";
import type {
  WebhookRouteListFilter,
  WebhookRouteListPage,
  WebhookRouteRepository,
} from "@domain/contracts";
import type { WebhookRouteConfiguration } from "@domain/entities";

/** Must match `terraform/modules/dynamodb` GSI name and keys. */
export const SOURCE_EVENT_TYPE_GSI = "source-event-type-index";

/**
 * DynamoDB persistence for `WebhookRouteConfiguration`.
 * Uses table PK `id` and GSI `source-event-type-index` (PK: `source`, SK: `eventType`).
 */
export class DynamoDbWebhookRouteRepository implements WebhookRouteRepository {
  constructor(
    private readonly client: DynamoDBDocumentClient,
    private readonly tableName: string,
  ) {}

  async findActiveBySourceAndEventType(
    source: string,
    eventType: string,
  ): Promise<WebhookRouteConfiguration | null> {
    const result = await this.client.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: SOURCE_EVENT_TYPE_GSI,
        KeyConditionExpression: "#s = :source AND #e = :eventType",
        ExpressionAttributeNames: {
          "#s": "source",
          "#e": "eventType",
        },
        ExpressionAttributeValues: {
          ":source": source,
          ":eventType": eventType,
        },
        Limit: 5,
      }),
    );
    const items = (result.Items ?? []) as WebhookRouteConfiguration[];
    const active = items.find((r) => r.isActive);
    return active ?? null;
  }

  async findById(id: string): Promise<WebhookRouteConfiguration | null> {
    const result = await this.client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { id },
      }),
    );
    return (result.Item as WebhookRouteConfiguration | undefined) ?? null;
  }

  async list(
    filter: WebhookRouteListFilter,
    page: number,
    pageSize: number,
  ): Promise<WebhookRouteListPage> {
    const result = await this.client.send(
      new ScanCommand({
        TableName: this.tableName,
      }),
    );
    let items = (result.Items ?? []) as WebhookRouteConfiguration[];
    if (filter.source !== undefined) {
      items = items.filter((i) => i.source === filter.source);
    }
    if (filter.eventType !== undefined) {
      items = items.filter((i) => i.eventType === filter.eventType);
    }
    if (filter.isActive !== undefined) {
      items = items.filter((i) => i.isActive === filter.isActive);
    }
    const total = items.length;
    const start = Math.max(0, (page - 1) * pageSize);
    const slice = items.slice(start, start + pageSize);
    return {
      items: slice,
      page,
      pageSize,
      total,
    };
  }

  async create(
    input: Omit<WebhookRouteConfiguration, "id" | "createdAt" | "updatedAt">,
  ): Promise<WebhookRouteConfiguration> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const route: WebhookRouteConfiguration = {
      ...input,
      id,
      createdAt: now,
      updatedAt: now,
    };
    await this.client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: route,
        ConditionExpression: "attribute_not_exists(id)",
      }),
    );
    return route;
  }

  async update(route: WebhookRouteConfiguration): Promise<WebhookRouteConfiguration> {
    const updated: WebhookRouteConfiguration = {
      ...route,
      updatedAt: new Date().toISOString(),
    };
    await this.client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: updated,
      }),
    );
    return updated;
  }

  async deleteById(id: string): Promise<boolean> {
    try {
      await this.client.send(
        new DeleteCommand({
          TableName: this.tableName,
          Key: { id },
          ConditionExpression: "attribute_exists(id)",
        }),
      );
      return true;
    } catch (e) {
      if (e instanceof ConditionalCheckFailedException) return false;
      throw e;
    }
  }
}
