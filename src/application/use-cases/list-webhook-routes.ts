import type { Logger, WebhookRouteListFilter, WebhookRouteListPage, WebhookRouteRepository } from "@domain/contracts";

export type ListWebhookRoutesInput = {
  readonly filter: WebhookRouteListFilter;
  readonly page: number;
  readonly pageSize: number;
};

export class ListWebhookRoutesUseCase {
  constructor(
    private readonly routes: WebhookRouteRepository,
    private readonly logger: Logger,
  ) {}

  async execute(input: ListWebhookRoutesInput): Promise<WebhookRouteListPage> {
    // TODO: delegate to repository
    void input;
    this.logger.info("list webhook routes (scaffold)");
    return this.routes.list(input.filter, input.page, input.pageSize);
  }
}
