// # src/main/server.ts
import { loadRuntimeConfig } from "@main/config/runtime-config";
import { composeCoreAdapters } from "@main/factories/infra/compose-core-adapters";
import { composeHttpControllerSuite } from "@main/factories/controllers/compose-http-controller-suite";
import { composeHttpUseCaseSuite } from "@main/factories/use-cases/compose-http-use-case-suite";
import { makeHttpApplication } from "@main/factories/make-http-application";

const config = loadRuntimeConfig("api");
const core = composeCoreAdapters(config);
const useCases = composeHttpUseCaseSuite(core);
const controllers = composeHttpControllerSuite(useCases);
const app = makeHttpApplication(controllers, {
  logger: core.logger,
  metrics: core.metrics,
  tracer: core.tracer,
  serviceName: config.otelServiceName,
});

app.listen(config.port, () => {
  console.log(
    JSON.stringify({
      message: "webhook-ms API listening",
      port: config.port,
    }),
  );
});
