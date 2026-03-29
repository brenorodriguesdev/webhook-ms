// # tests/helpers/fakes/in-memory-webhook-route-repository.ts
import type {
  WebhookRouteListFilter,
  WebhookRouteListPage,
  WebhookRouteRepository,
} from "@domain/contracts";
import type { WebhookRouteConfiguration } from "@domain/entities";

export class InMemoryWebhookRouteRepository implements WebhookRouteRepository {
  private readonly byId = new Map<string, WebhookRouteConfiguration>();

  seed(route: WebhookRouteConfiguration): void {
    this.byId.set(route.id, route);
  }

  clear(): void {
    this.byId.clear();
  }

  async findActiveBySourceAndEventType(
    source: string,
    eventType: string,
  ): Promise<WebhookRouteConfiguration | null> {
    for (const r of this.byId.values()) {
      if (r.source === source && r.eventType === eventType && r.isActive) return r;
    }
    return null;
  }

  async findById(id: string): Promise<WebhookRouteConfiguration | null> {
    return this.byId.get(id) ?? null;
  }

  async list(
    filter: WebhookRouteListFilter,
    page: number,
    pageSize: number,
  ): Promise<WebhookRouteListPage> {
    let items = [...this.byId.values()];
    if (filter.source !== undefined) items = items.filter((i) => i.source === filter.source);
    if (filter.eventType !== undefined) items = items.filter((i) => i.eventType === filter.eventType);
    if (filter.isActive !== undefined) items = items.filter((i) => i.isActive === filter.isActive);
    const total = items.length;
    const start = Math.max(0, (page - 1) * pageSize);
    return {
      items: items.slice(start, start + pageSize),
      page,
      pageSize,
      total,
    };
  }

  async create(
    input: Omit<WebhookRouteConfiguration, "id" | "createdAt" | "updatedAt">,
  ): Promise<WebhookRouteConfiguration> {
    const id = `id-${this.byId.size + 1}`;
    const now = new Date().toISOString();
    const route: WebhookRouteConfiguration = { ...input, id, createdAt: now, updatedAt: now };
    this.byId.set(id, route);
    return route;
  }

  async update(route: WebhookRouteConfiguration): Promise<WebhookRouteConfiguration> {
    const updated: WebhookRouteConfiguration = { ...route, updatedAt: new Date().toISOString() };
    this.byId.set(route.id, updated);
    return updated;
  }

  async deleteById(id: string): Promise<boolean> {
    return this.byId.delete(id);
  }
}
