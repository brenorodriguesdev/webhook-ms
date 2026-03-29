# # docs/development.md

## OpenAPI as source of truth

- The HTTP contract lives in **`contracts/http/openapi.yaml`**.
- **Scalar** loads that file at runtime (see `src/main/config/openapi-path.ts` and `src/main/routes/docs.routes.ts`). Edit the YAML only—do not duplicate paths or schemas in code comments as the authoritative spec.
- Raw YAML is also served at **`GET /docs/openapi.yaml`** for clients and CI.

## Path aliases

TypeScript path aliases (`@domain`, `@application`, `@infra`, `@presentation`, `@validation`, `@main`) are defined in `tsconfig.json`. Production `dist/` output is rewritten with `tsc-alias` so Node resolves imports correctly.

## Entrypoints

- **`src/main/server.ts`** — HTTP API only.
- **`src/main/worker.ts`** — SQS consumer / worker only.

Run both locally when exercising the full async pipeline.

## Local stack

See the root **README.md** for Docker Compose (LocalStack, observability, Grafana). Use **`.env.example`** as a template; point `AWS_ENDPOINT_URL` at LocalStack when emulating AWS.
