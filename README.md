# # README.md

# webhook-ms

**webhook-ms** is a Node.js TypeScript microservice that **accepts inbound webhooks**, **matches them to configured routes**, optionally **verifies payload integrity** (e.g. HMAC), **enqueues events to Amazon SQS**, and processes them **asynchronously** with a separate **worker** that **transforms** payloads and **delegates** HTTP calls to downstream endpoints. **Route configuration** is stored in **DynamoDB**; **infrastructure** is described with **Terraform**.

---

## Summary

| Capability | Description |
|------------|-------------|
| Webhook intake | `POST /webhooks/:source` — JSON body with `eventType` + `payload`, async **202** response |
| Route CRUD | `POST/GET/PUT/DELETE` under `/webhook-routes` |
| Async boundary | SQS between API and worker |
| Persistence | DynamoDB for `WebhookRouteConfiguration` |
| API docs | **Scalar** UI at **`/docs`**, OpenAPI from **`contracts/http/openapi.yaml`** (single source of truth) |
| Observability | OpenTelemetry traces (optional OTLP), structured logs, metrics hooks |
| Local dev | Docker Compose: API, worker, LocalStack, OTel Collector, Tempo, Loki, Promtail, Prometheus, Grafana |
| IaC | Terraform modules for SQS (+ DLQ), DynamoDB (+ GSI), IAM policies |

---

## Architecture overview

- **Layered layout**: `domain` → `application` (use cases, services) → `infra` (AWS, HTTP, security, observability) → `presentation` (controllers, middlewares) → `validation` → `main` (composition only: config, factories, routes, `server.ts` / `worker.ts`).
- **Two runtimes**: the **HTTP API** (`src/main/server.ts`) and the **worker** (`src/main/worker.ts`) share domain/application/infra code; they are **not** merged into one process.
- **Factories**: one factory per controller, use case, service, and major infra adapter; wired in `src/main/factories`.
- **SQS**: API enqueues **webhook event messages**; the worker consumes, transforms, and delegates.
- **DynamoDB**: stores route definitions (source, event type, verification, transformation rules, destination URL/auth).
- **Flows**: intake → match route → verify → enqueue → worker → transform → delegate outbound HTTP (with **destination auth** from env refs).

---

## Project structure (simplified)

```
contracts/          # OpenAPI + JSON Schemas (authoritative HTTP & message contracts)
docs/               # Developer notes (e.g. development.md)
src/
  domain/           # Entities, ports, errors
  application/      # Use cases & domain services
  infra/            # AWS SDK, HTTP delegation, HMAC, OTEL adapters, queues
  presentation/     # Express controllers & middlewares
  validation/       # Validators & contracts metadata
  main/             # server.ts, worker.ts, factories, routes, config
terraform/
  modules/          # sqs, dynamodb, iam
  envs/dev/         # Composed dev stack
tests/              # Jest unit + Supertest E2E
observability/      # OTel collector, Tempo, Loki, Prometheus, Grafana provisioning
```

---

## Requirements

| Tool | Notes |
|------|--------|
| **Node.js** | **22.x** (aligned with Dockerfile; LTS recommended) |
| **npm** | Used in scripts (`package-lock.json` present) |
| **Docker / Compose** | For local stack (`docker compose`) |
| **Terraform** | **≥ 1.5** for `terraform/envs/dev` |
| **AWS CLI** | Optional: useful with LocalStack or real AWS debugging |

---

## Environment variables

Copy **`.env.example`** to **`.env`** for local use. Never commit secrets.

| Variable | Purpose | Local / dev | Secret? |
|----------|---------|-------------|---------|
| `NODE_ENV` | Runtime mode | dev | no |
| `PORT` | API port (default `3000`) | dev | no |
| `AWS_REGION` | AWS region | all | no |
| `AWS_ENDPOINT_URL` | Custom SDK endpoint (e.g. LocalStack) | local | no |
| `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` | Credentials | local test / CI | **yes** in prod |
| `SQS_QUEUE_URL` | Primary queue URL | all | no |
| `WEBHOOK_ROUTES_TABLE_NAME` | DynamoDB table | all | no |
| `OTEL_SERVICE_NAME` | Service name in traces | all | no |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | OTLP HTTP base (e.g. `http://localhost:4318`) | dev | no |
| `OPENAPI_SPEC_PATH` | Override path to OpenAPI YAML | optional | no |

Verification secrets for HMAC routes use **env refs** inside route configuration (not listed here); keep those in SSM/Secrets Manager in production.

---

## Running locally

### Install

```bash
npm ci
```

### API (from repo root)

```bash
npm run build
npm run start:api
# or during development:
npm run dev:api
```

### Worker (separate terminal)

```bash
npm run build
npm run start:worker
# or:
npm run dev:worker
```

### Docker Compose (LocalStack + observability + API + worker)

```bash
npm run docker:up
```

- API: **http://localhost:3000**
- Grafana: **http://localhost:3001** (default admin / admin in Compose — **change for anything beyond local**)
- Prometheus: **http://localhost:9090**
- OTLP HTTP (collector): **http://localhost:4318**

---

## API documentation (Scalar)

- **Interactive docs**: **http://localhost:3000/docs**
- **Raw OpenAPI** (same file Scalar uses): **http://localhost:3000/docs/openapi.yaml**

The canonical spec is **`contracts/http/openapi.yaml`**. Scalar reads it at startup; the Docker image **copies `contracts/`** so docs work in containers. Override with **`OPENAPI_SPEC_PATH`** if needed.

---

## Testing

| Command | Description |
|---------|-------------|
| `npm test` | All Jest tests |
| `npm run test:unit` | Unit tests |
| `npm run test:e2e` | Supertest E2E (HTTP) |
| `npm run test:coverage` | Coverage report |
| `npm run test:watch` | Watch mode |

Tests **do not** require real AWS; fakes and mocks live under `tests/helpers`.

---

## Terraform

Files live under **`terraform/`**:

```bash
cd terraform/envs/dev
terraform init
terraform plan -var-file=terraform.tfvars.example   # or your tfvars
terraform apply
terraform destroy
```

**Note:** **`.terraform.lock.hcl`** should be **committed** so everyone uses the same provider versions. The **`.gitignore`** ignores local **`terraform.tfvars`** and state files, not the lock file.

---

## Observability

- The API and worker initialize **OpenTelemetry** when configured; traces can be exported via **OTLP HTTP** to the **OpenTelemetry Collector** (see Compose).
- **Tempo** stores traces; **Grafana** can query Tempo (datasource provisioned under `observability/grafana/provisioning`).
- **Loki** + **Promtail** support log aggregation; **Prometheus** scrapes itself by default in the sample config (extend to scrape your metrics endpoint when exposed).
- Structured **request logs** and **HTTP metrics** middleware run on the API (see `presentation/middlewares`).

---

## Example flows

1. **Create a route** — `POST /webhook-routes` with `source`, `eventType`, `destinationUrl`, `inboundVerification`, `transformationRules`, etc. (see OpenAPI).
2. **Send a webhook** — `POST /webhooks/{source}` with JSON `{ "eventType": "...", "payload": { ... } }` → **202** with `eventId` / `traceId` when matched and verified.
3. **Worker** — reads SQS messages, runs **transform** + **delegate** use cases (scaffold/progressive implementation per spec).

---

## Development notes

- **Imports**: TypeScript path aliases (`@domain/*`, `@application/*`, …); no `.js` suffix in source.
- **Barrels**: `index.ts` re-exports per layer; avoid circular imports.
- **Factories**: compose adapters and use cases in `src/main/factories`.
- **OpenAPI**: edit **`contracts/http/openapi.yaml`** first; Scalar reflects it (see **`docs/development.md`**).

---

## Future improvements

- Harden production deployment (ECS/EKS/Lambda patterns), WAF/API Gateway auth
- Central secrets (SSM, Secrets Manager) for HMAC and destination tokens
- DLQ replay tooling and operational runbooks
- Richer transformation engine and schema versioning per spec

---

## License

Private / internal unless otherwise stated.
