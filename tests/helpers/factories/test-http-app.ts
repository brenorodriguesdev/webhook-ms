// # tests/helpers/factories/test-http-app.ts
import { composeHttpControllerSuite } from "@main/factories/controllers/compose-http-controller-suite";
import { composeHttpUseCaseSuite } from "@main/factories/use-cases/compose-http-use-case-suite";
import { makeHttpApplication } from "@main/factories/make-http-application";
import type express from "express";
import { buildTestCoreAdapters, type TestCoreOptions } from "@tests/helpers/factories/test-core-adapters";
import type { CoreAdapters } from "@main/factories/infra/core-adapters.types";
import { InMemoryWebhookRouteRepository } from "@tests/helpers/fakes/in-memory-webhook-route-repository";
import { MockQueueProducer } from "@tests/helpers/mocks/mock-queue-producer";

export type TestHttpApp = {
  readonly app: express.Application;
  readonly core: CoreAdapters & {
    readonly routes: InMemoryWebhookRouteRepository;
    readonly queueProducer: MockQueueProducer;
  };
};

export function buildTestHttpApp(options: TestCoreOptions = {}): TestHttpApp {
  const core = buildTestCoreAdapters(options);
  const useCases = composeHttpUseCaseSuite(core);
  const controllers = composeHttpControllerSuite(useCases);
  const app = makeHttpApplication(controllers, {
    logger: core.logger,
    metrics: core.metrics,
    tracer: core.tracer,
    serviceName: "webhook-ms-test",
  });
  return { app, core };
}
