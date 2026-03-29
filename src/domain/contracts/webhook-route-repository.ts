import type { WebhookRouteConfiguration } from "@domain/entities/webhook-route-configuration";

export type WebhookRouteListFilter = {
  readonly source?: string;
  readonly eventType?: string;
  readonly isActive?: boolean;
};

export type WebhookRouteListPage = {
  readonly items: readonly WebhookRouteConfiguration[];
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
};

/** Persistence port for `WebhookRouteConfiguration`. */
export interface WebhookRouteRepository {
  findActiveBySourceAndEventType(
    source: string,
    eventType: string,
  ): Promise<WebhookRouteConfiguration | null>;

  findById(id: string): Promise<WebhookRouteConfiguration | null>;

  list(
    filter: WebhookRouteListFilter,
    page: number,
    pageSize: number,
  ): Promise<WebhookRouteListPage>;

  create(
    input: Omit<WebhookRouteConfiguration, "id" | "createdAt" | "updatedAt">,
  ): Promise<WebhookRouteConfiguration>;

  update(route: WebhookRouteConfiguration): Promise<WebhookRouteConfiguration>;

  deleteById(id: string): Promise<boolean>;
}
