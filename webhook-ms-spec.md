# webhook-ms — Technical Specification

**Version:** 1.1  
**Status:** Authoritative (single source of truth)  
**Last updated:** 2026-03-29

This document defines the behavior, contracts, and operational characteristics of the `webhook-ms` microservice. It drives OpenAPI generation, Node.js/TypeScript API and worker implementation, Terraform provisioning, and a Docker Compose–based local observability stack aligned with OpenTelemetry.

**Section index:** §1 Overview · §2 Goals · §3 Service Responsibilities · §4 High-Level Architecture · §5 End-to-End Flows · §6 Functional Requirements · §7 Non-Functional Requirements · §8 API Design · §9 Data Models · §10 Message Contract (SQS) · §11 Route Matching Rules · §12 Transformation Rules · §13 Delegation Rules · §14 Inbound Payload Verification · §15 Outbound Authentication · §16 Error Handling · §17 Retry Behavior · §18 Dead-Letter Queue Considerations · §19 Worker Processing Behavior · §20 Configuration Management Rules · §21 Observability · §22 Local Development and Observability Stack · §23 Proposed Project Structure · §24 Security Considerations · §25 Infrastructure Considerations · §26 Edge Cases · §27 Assumptions · §28 Future Improvements

---

## 1. Overview

`webhook-ms` is a decoupled integration microservice that receives HTTP webhook events from source systems, validates payload authenticity where configured, normalizes and enqueues events to Amazon SQS, and delegates transformed payloads to downstream HTTP endpoints via an asynchronous processing model.

The service sits at the boundary between internal platforms and external third-party systems. Inbound API authentication is **not** implemented inside this service; it is assumed to be enforced upstream (e.g., API Gateway). The service **does** implement payload verification (e.g., HMAC) per route configuration and outbound authentication when calling destinations.

| Aspect | Choice |
|--------|--------|
| Runtime | Node.js, TypeScript |
| Async transport | Amazon SQS |
| Worker (V1) | Long-running process on developer machine (not AWS Lambda) |
| Infra as code | Terraform |
| Processing | Asynchronous end-to-end after HTTP 202 |
| Local observability | OpenTelemetry; Tempo (traces); Loki (logs); Prometheus (metrics); Grafana (dashboards); optional OpenTelemetry Collector |
| Local orchestration | Docker Compose (dev/simulation only; manifests are implementation artifacts) |

---

## 2. Goals

| Goal | Description |
|------|-------------|
| G1 | Provide a reusable integration layer for webhook intake, routing, transformation, and delegation. |
| G2 | Decouple producers (sources) from consumers (destinations) via a durable queue. |
| G3 | Support configuration-driven behavior without code changes for new routes (within defined capabilities). |
| G4 | Establish clear contracts for messages, APIs, and errors to enable parallel implementation (API, worker, Terraform). |
| G5 | Prepare for DLQ, retries, replay, and richer routing without redesigning V1 contracts. |
| G6 | Make request and worker paths **observable end-to-end** in local development using OpenTelemetry and a standard LGTM-style stack (Loki, Grafana, Tempo, Prometheus), with production-ready instrumentation patterns. |

---

## 3. Service Responsibilities

### 3.1 In scope

- Accept `POST /webhooks/:source` with JSON bodies (unless otherwise specified for a source).
- Validate syntactic/semantic requirements for intake (see §7).
- Resolve `eventType` from the payload and match an **active** `WebhookRouteConfiguration` by `(source, eventType)`.
- Apply inbound payload verification **before** enqueueing (§14).
- Normalize intake into a canonical **SQS message** (§10), enqueue, respond `202 Accepted`.
- Expose CRUD for webhook route configurations (§8).
- Provide a **local worker** that polls SQS, transforms, authenticates outbound calls, and delegates to `destinationUrl`.
- Emit traces, metrics, and structured logs per §21; integrate with OpenTelemetry SDK.

### 3.2 Out of scope (V1)

- Inbound HTTP authentication (handled by API Gateway or equivalent).
- Lambda-based workers, Step Functions, or ECS task definitions (V1 worker is local only).
- UI or admin console beyond HTTP APIs.
- Arbitrary code execution in transformations (mapping-only **V1 strategy**, §12).

---

## 4. High-Level Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌──────────────┐
│ API Gateway /   │────▶│   webhook-ms    │────▶│  SQS Queue   │
│ Edge auth       │     │  (HTTP API)     │     │  (primary)   │
└─────────────────┘     └────────┬────────┘     └──────┬───────┘
                                 │ OTel                   │ long poll
                                 ▼                        ▼
                          ┌──────────────┐          ┌──────────────┐
                          │ Telemetry    │          │ Local Worker │
                          │ (OTel →      │          │ (+ OTel)     │
                          │  Collector / │          └──────┬───────┘
                          │  backends)   │                 │ HTTPS
                          └──────────────┘                 ▼
                                                    ┌──────────────┐
                                                    │ Destination  │
                                                    │ endpoints    │
                                                    └──────────────┘
```

**Components:**

| Component | Role |
|-----------|------|
| HTTP API | Intake, validation, verification, enqueue, route CRUD, persistence of configurations |
| SQS | Durable buffer between intake and processing; enables retries via visibility timeout |
| Local worker | Batch receive, transform, delegate, delete on success |
| Terraform | SQS, DLQ, queue policies; future IAM, secrets, managed persistence (§25) |
| Observability | OpenTelemetry instrumentation; export to Prometheus (metrics), Tempo (traces), Loki (logs) via Collector or direct exporters in dev |

**Configuration store:** Implementation must persist `WebhookRouteConfiguration` in a durable store (technology is an implementation choice; production persistence may later be Terraform-managed—§25).

---

## 5. End-to-End Flows

### 5.1 Webhook intake (`POST /webhooks/:source`)

| Step | Action |
|------|--------|
| 1 | Extract `source` from path parameter `source` (case-sensitive string as stored in route config). |
| 2 | Read and preserve **raw body** bytes/string as required for verification (§14). |
| 3 | Parse JSON body; reject if not valid JSON (unless a future source-specific content type is added—see §28). |
| 4 | Validate against intake schema (§7.1): required fields including `eventType`. |
| 5 | Extract `eventType` (string, non-empty). |
| 6 | Load active route where `WebhookRouteConfiguration.source === source` AND `eventType === eventType` AND `isActive === true`. If none match, respond with error (§16). |
| 7 | Apply `inboundVerification` for that route (§14). On failure, reject **before** enqueue. |
| 8 | Generate `eventId` (UUID v4, lowercase hex with hyphens). |
| 9 | Obtain `traceId` from inbound header `x-trace-id` if present and valid; else generate new UUID v4. |
| 10 | Build normalized message (§10) including metadata: `eventId`, `source`, `eventType`, `receivedAt` (RFC 3339 UTC), `traceId`, `routeConfigurationId`. |
| 11 | Send message to primary SQS queue. |
| 12 | Respond `202 Accepted` with body containing `eventId`, `traceId`, and optionally `receivedAt` (§8). |

**Ordering:** Verification must complete successfully before any enqueue operation.

### 5.2 Worker processing

| Step | Action |
|------|--------|
| 1 | Long-poll SQS (`WaitTimeSeconds` configurable, default 20, max 20 per AWS). |
| 2 | Receive up to `maxNumberOfMessages` (configurable batch size, default 10, max 10). |
| 3 | For each message: parse JSON; on parse failure, treat as poison (see §17–§18). |
| 4 | Load `WebhookRouteConfiguration` by `routeConfigurationId` from message. If missing or inactive, do not delete message; rely on retry/DLQ path (§17). |
| 5 | Apply `transformationRules` to produce outbound JSON (§12). |
| 6 | Resolve `destinationAuth` (§15); build headers; **never** log or expose secret values. |
| 7 | HTTP request to `destinationUrl` with configured `method`. |
| 8 | **Success** (§13): delete message from queue. |
| 9 | **Failure**: do **not** delete; message becomes visible again after visibility timeout for retry (§17). |

### 5.3 Route configuration CRUD

| Operation | Endpoint | Behavior summary |
|-----------|----------|------------------|
| Create | `POST /webhook-routes` | Create configuration; validate uniqueness of `(source, eventType)` among active or all rows per product rule (§20). |
| List | `GET /webhook-routes` | Paginated list with optional filters. |
| Read | `GET /webhook-routes/:id` | Return one configuration by `id`. |
| Update | `PUT /webhook-routes/:id` | Full replace of mutable fields; validate same as create. |
| Delete | `DELETE /webhook-routes/:id` | Hard or soft delete per §20; deleted/inactive routes must not match intake. |

---

## 6. Functional Requirements

| ID | Requirement |
|----|-------------|
| FR-1 | Expose `POST /webhooks/:source` as defined in §5.1 and §8. |
| FR-2 | Expose webhook route CRUD endpoints as defined in §5.3 and §8. |
| FR-3 | Persist `WebhookRouteConfiguration` with all fields in §9. |
| FR-4 | Enforce route matching rules in §11. |
| FR-5 | Support transformation rules in §12 (V1 mapping strategy). |
| FR-6 | Support delegation rules in §13. |
| FR-7 | Support inbound verification strategies `none` and `hmac_sha256` (§14). |
| FR-8 | Support outbound auth `none`, `bearer_token`, `static_header` (§15). |
| FR-9 | Worker must use SQS long polling and batch receive (§19). |
| FR-10 | Secrets referenced by env-backed refs must be resolved only at runtime from environment variables (§15, §24). |
| FR-11 | Instrument API and worker with OpenTelemetry (traces and metrics per §21); propagate `traceId` consistently with log and trace correlation. |

---

## 7. Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| Availability | API and worker deployable independently; queue absorbs traffic spikes. |
| Performance | Intake path must minimize work before 202; heavy work deferred to worker. |
| Durability | Accepted events must be persisted in SQS before 202 response. |
| Security | No secrets in logs or API responses; TLS for outbound HTTPS. |
| Observability | Structured logs, metrics, and distributed traces per §21; local stack per §22. |
| Idempotency | Intake may generate duplicate `eventId` only if client retries the same request; optional idempotency header is **future** (§28). |

---

## 8. API Design

### 8.1 Conventions

- Base path: implementation-defined prefix (e.g. `/v1`); examples below use resource paths relative to service root.
- Content-Type: `application/json` unless noted.
- Errors: JSON body where applicable (§16).
- Correlation: API accepts optional `x-trace-id` on intake; propagates in response and SQS message; must align with W3C `traceparent` when using OpenTelemetry (§21).

### 8.2 `POST /webhooks/:source`

**Path parameters**

| Name | Type | Description |
|------|------|-------------|
| `source` | string | Must match `WebhookRouteConfiguration.source` for routing. |

**Headers**

| Name | Required | Description |
|------|----------|-------------|
| `Content-Type` | Yes | `application/json` |
| `x-trace-id` | No | Client-supplied trace id; if absent, server generates one |

**Request body (intake envelope)**

The intake JSON must include at least:

```json
{
  "eventType": "customer.created",
  "payload": {}
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `eventType` | string | Yes | Selects route together with `source`. |
| `payload` | object | Yes | Opaque object for transformation; may be empty. |

Additional top-level fields may be allowed if not conflicting with reserved names; **V1** implementation may restrict to `eventType` and `payload` only for validation simplicity.

**Response `202 Accepted`**

```json
{
  "eventId": "550e8400-e29b-41d4-a716-446655440000",
  "traceId": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
  "receivedAt": "2026-03-29T10:00:00.000Z"
}
```

### 8.3 `POST /webhook-routes`

Creates a `WebhookRouteConfiguration`.

**Request body:** Full resource without server-generated fields (`id`, `createdAt`, `updatedAt` may be omitted on create; server assigns).

**Response `201 Created`:** Created resource including `id`, `createdAt`, `updatedAt`.

### 8.4 `GET /webhook-routes`

**Query parameters (recommended)**

| Name | Type | Description |
|------|------|-------------|
| `source` | string | Filter by source |
| `eventType` | string | Filter by event type |
| `isActive` | boolean | Filter by active flag |
| `page` | integer | Page number (1-based) |
| `pageSize` | integer | Max items per page (cap e.g. 100) |

**Response `200 OK`:** Paginated list wrapper, e.g.

```json
{
  "items": [],
  "page": 1,
  "pageSize": 20,
  "total": 0
}
```

### 8.5 `GET /webhook-routes/:id`

**Response `200 OK`:** Single `WebhookRouteConfiguration`.  
**Response `404`:** When not found.

### 8.6 `PUT /webhook-routes/:id`

**Request body:** Full replacement of mutable fields (same schema as resource).

**Response `200 OK`:** Updated resource.  
**Response `404`:** When not found.

### 8.7 `DELETE /webhook-routes/:id`

**Response `204 No Content`** on success.  
**Response `404`:** When not found.

---

## 9. Data Models

### 9.1 `WebhookRouteConfiguration`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Server-generated | Stable identifier (e.g. UUID or `cfg-` prefixed). |
| `name` | string | Yes | Human-readable label. |
| `source` | string | Yes | Path-aligned source key; matched with `POST /webhooks/:source`. |
| `eventType` | string | Yes | Matched with body `eventType`. |
| `destinationUrl` | string (URL) | Yes | HTTPS recommended; must be absolute URL. |
| `method` | string | Yes | HTTP method for delegation (e.g. `POST`, `PUT`). |
| `isActive` | boolean | Yes | If false, route does not match intake. |
| `description` | string | No | Optional documentation. |
| `transformationRules` | object | Yes | Map of output key → dot-path expression (§12). |
| `inboundVerification` | object | Yes | Discriminated union (§9.2). |
| `destinationAuth` | object | Yes | Discriminated union (§9.3). |
| `createdAt` | string (RFC 3339) | Server-generated | UTC creation timestamp. |
| `updatedAt` | string (RFC 3339) | Server-generated | UTC last update timestamp. |

**Example**

```json
{
  "id": "cfg-123",
  "name": "Shopify Customer Created to CRM",
  "source": "shopify",
  "eventType": "customer.created",
  "destinationUrl": "https://internal-api.company.com/customers/webhook",
  "method": "POST",
  "isActive": true,
  "description": "Delegates Shopify customer.created events",
  "transformationRules": {
    "customerId": "payload.id",
    "fullName": "payload.name",
    "emailAddress": "payload.email"
  },
  "inboundVerification": {
    "type": "hmac_sha256",
    "headerName": "x-signature",
    "secretRef": "SHOPIFY_SECRET"
  },
  "destinationAuth": {
    "type": "bearer_token",
    "tokenRef": "CRM_WEBHOOK_TOKEN"
  },
  "createdAt": "2026-03-29T10:00:00Z",
  "updatedAt": "2026-03-29T10:00:00Z"
}
```

### 9.2 `inboundVerification` variants

| `type` | Fields | Description |
|--------|--------|-------------|
| `none` | — | No verification. |
| `hmac_sha256` | `headerName` (string), `secretRef` (string) | HMAC-SHA256 over **raw request body**; compare to header value per §14. |

```json
{ "type": "none" }
```

```json
{
  "type": "hmac_sha256",
  "headerName": "x-shopify-hmac-sha256",
  "secretRef": "SHOPIFY_SECRET"
}
```

### 9.3 `destinationAuth` variants

| `type` | Fields | Description |
|--------|--------|-------------|
| `none` | — | No extra auth headers. |
| `bearer_token` | `tokenRef` (string) | `Authorization: Bearer <token>` |
| `static_header` | `headerName` (string), `valueRef` (string) | Single header with value from env. |

```json
{ "type": "none" }
```

```json
{
  "type": "bearer_token",
  "tokenRef": "CRM_WEBHOOK_TOKEN"
}
```

```json
{
  "type": "static_header",
  "headerName": "X-Api-Key",
  "valueRef": "INTERNAL_API_KEY"
}
```

`secretRef`, `tokenRef`, and `valueRef` are **logical names** that resolve to environment variables (e.g. `SHOPIFY_SECRET` → `process.env.SHOPIFY_SECRET`).

---

## 10. Message Contract (SQS)

### 10.1 Queue message body (JSON)

Each message must be a single JSON object:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `schemaVersion` | string | Yes | Fixed `"1"` for V1. |
| `eventId` | string (UUID) | Yes | Same as returned to client on 202. |
| `source` | string | Yes | From path. |
| `eventType` | string | Yes | From intake body. |
| `receivedAt` | string (RFC 3339) | Yes | Server time at acceptance. |
| `traceId` | string | Yes | From header or generated. |
| `routeConfigurationId` | string | Yes | Matched route `id`. |
| `payload` | object | Yes | Copy of intake `payload` (deep clone). |

**Example**

```json
{
  "schemaVersion": "1",
  "eventId": "550e8400-e29b-41d4-a716-446655440000",
  "source": "shopify",
  "eventType": "customer.created",
  "receivedAt": "2026-03-29T10:00:00.000Z",
  "traceId": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
  "routeConfigurationId": "cfg-123",
  "payload": {
    "id": "123",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### 10.2 Message attributes (optional)

Implementations may add SQS message attributes for filtering (e.g. `source`, `eventType`) for future consumers; not required for V1 worker if body is sufficient.

### 10.3 Serialization

- UTF-8 JSON, no pretty-printing.
- Max message size: subject to SQS limit (256 KB); oversized payloads must be rejected at intake with `413` or `400` per product policy.

---

## 11. Route Matching Rules

1. **Primary key:** A match requires `source` (path) **equals** `WebhookRouteConfiguration.source` AND `eventType` (body) **equals** `WebhookRouteConfiguration.eventType`.
2. **Active flag:** `isActive` must be `true`.
3. **Uniqueness:** At most one active configuration may exist per `(source, eventType)` pair. If multiple rows exist due to data error, implementation must define deterministic behavior (e.g. reject intake with `500` or select most recently updated); **recommended:** enforce uniqueness at DB level and reject duplicates on create/update.
4. **No match:** Respond `404` or `422` with explicit error code (§16); do not enqueue.

---

## 12. Transformation Rules

### 12.1 V1 strategy: declarative mapping

**V1** uses a **single transformation strategy**: static **key → dot-path** mapping evaluated against a fixed transformation root (§12.2). This is intentional: it keeps the worker deterministic, testable, and free of arbitrary code execution. Alternative strategies (templating, JSONata, WASM, remote transforms) are **out of scope for V1** and belong under **future improvements** (§28).

### 12.2 Model

`transformationRules` is an object whose keys are **output property names** and whose values are **dot-path strings** evaluated against a **transformation root** derived from the SQS message.

**Transformation root for path evaluation:**

```json
{
  "payload": { },
  "metadata": {
    "eventId": "...",
    "source": "...",
    "eventType": "...",
    "receivedAt": "...",
    "traceId": "...",
    "routeConfigurationId": "..."
  }
}
```

The intake `payload` is placed under `payload`. Metadata mirrors §10.1.

### 12.3 Evaluation

- For each rule key `K` with path `P`, resolve value by walking `P` on the transformation root (e.g. `payload.id` → `root.payload.id`).
- If a path is missing or intermediate segment is not an object, the output value is `null` or omitted per implementation policy; **recommended:** omit key if null/undefined to keep payloads clean.
- **V1:** output keys are top-level strings only (no `a.b` in output keys). Nested output objects require a future schema extension.

### 12.4 Example

**Input message payload (inside worker):**

```json
{
  "payload": {
    "id": "123",
    "name": "John Doe"
  }
}
```

**Rules:**

```json
{
  "customerId": "payload.id",
  "fullName": "payload.name"
}
```

**Output:**

```json
{
  "customerId": "123",
  "fullName": "John Doe"
}
```

---

## 13. Delegation Rules

| Rule | Description |
|------|-------------|
| URL | Use `destinationUrl` from configuration; no redirects followed unless HTTP client explicitly allows (recommended: do not follow redirects for security). |
| Method | Use uppercase `method` from configuration. |
| Headers | `Content-Type: application/json`; add auth headers per §15. |
| Body | JSON-serialized output of §12. |
| Timeout | Configurable client timeout (e.g. 10–30s); document default. |
| Success | HTTP status 2xx (200–299) treated as success → delete SQS message. |
| Failure | Non-2xx or network error → do not delete; message visible after visibility timeout. |

---

## 14. Inbound Payload Verification

### 14.1 Purpose

Verification establishes **authenticity and integrity** of the webhook payload. **HMAC is not encryption or decryption**; it is a keyed hash used to detect tampering and prove the sender shared the secret.

### 14.2 Raw body requirement

Some strategies require the **raw HTTP request body** (byte sequence) as received by the server. Frameworks that parse JSON before verification must provide access to the raw buffer/string; verification must run on the same bytes the sender signed.

### 14.3 `none`

No verification; proceed if other validation passes.

### 14.4 `hmac_sha256`

| Step | Action |
|------|--------|
| 1 | Read header named `inboundVerification.headerName` (case-insensitive for header lookup per HTTP conventions). |
| 2 | Resolve secret: `process.env[inboundVerification.secretRef]` (or equivalent). If unset, fail verification. |
| 3 | Compute HMAC-SHA256 over the **raw body** using the secret. |
| 4 | Compare computed signature to header value using **constant-time** comparison if encodings align (hex, base64—see below). |
| 5 | On mismatch or missing header, reject request. |

**Encoding note:** Source systems vary (hex, base64, raw). Implementations must document supported encoding for V1 (e.g. Shopify uses base64). If multiple encodings must be supported, add optional field `encoding` in future schema; **V1** should pick one default (e.g. `base64`) and document it in deployment runbooks.

**Failure response:** `401 Unauthorized` or `403 Forbidden` with generic message; do not leak whether header was missing vs invalid.

---

## 15. Outbound Authentication

| `type` | Behavior |
|--------|----------|
| `none` | No additional headers beyond delegation defaults. |
| `bearer_token` | `Authorization: Bearer <token>` where `<token>` is from `process.env[tokenRef]`. |
| `static_header` | Header `headerName` with value from `process.env[valueRef]`. |

**Rules:**

- Apply headers **after** transformation, immediately before HTTP send.
- Secrets must **never** appear in logs, metrics labels, or API responses.
- Missing env var: treat as delegation failure (worker retry path).

---

## 16. Error Handling

### 16.1 HTTP API errors

| Condition | HTTP | Notes |
|-----------|------|-------|
| Invalid JSON body | `400` | |
| Missing `eventType` or `payload` | `400` | |
| No matching route | `404` or `422` | Consistent choice per deployment |
| Verification failed | `401` / `403` | |
| Message too large | `413` or `400` | |
| Internal error | `500` | Include correlation id in body |

**Error body (recommended shape)**

```json
{
  "error": {
    "code": "VERIFICATION_FAILED",
    "message": "Request could not be verified",
    "traceId": "6ba7b810-9dad-11d1-80b4-00c04fd430c8"
  }
}
```

### 16.2 Worker errors

- Non-retryable poison messages: malformed JSON not matching §10 → after N attempts or DLQ policy, move to DLQ (§18).
- Retryable: network errors, 5xx from destination, timeouts → do not delete; SQS redelivery.

---

## 17. Retry Behavior

| Layer | Mechanism |
|-------|-----------|
| SQS | Visibility timeout hides message after receive; if not deleted, message reappears for retry. |
| Worker | No delete on failure → automatic retry via SQS. |
| Max attempts | Configure `maxReceiveCount` on redrive policy to DLQ (§18). |

**Backoff:** SQS does not apply exponential backoff per consumer; retry interval is effectively visibility timeout + polling. Workers may increase visibility timeout extension (`ChangeMessageVisibility`) for long-running work—optional for V1.

---

## 18. Dead-Letter Queue Considerations

| Item | Specification |
|------|----------------|
| Purpose | Capture messages that exceed `maxReceiveCount` or are poison (invalid schema). |
| Terraform | Create primary queue + DLQ; redrive policy from primary to DLQ. |
| Processing | No automatic reprocessing in V1; operational replay is **future** (§28). |
| Alerting | CloudWatch alarm on DLQ depth > 0 recommended. |

---

## 19. Worker Processing Behavior

| Parameter | Recommended default | Notes |
|-----------|----------------------|-------|
| `WaitTimeSeconds` | 20 | Long polling |
| `MaxNumberOfMessages` | 10 | Batch |
| `VisibilityTimeout` | 60–300s | Greater than max delegation time |
| Concurrency | Single-threaded poll loop acceptable for V1 | Scale horizontally by multiple processes with caution (distinct consumers) |

**Idempotency:** Destinations may see duplicate deliveries; document **at-least-once** semantics.

**Shutdown:** On SIGTERM, finish in-flight HTTP requests where possible; do not delete message if HTTP outcome unknown after timeout.

---

## 20. Configuration Management Rules

1. **CRUD** is the only supported way to mutate routes in V1 (no file-based config).
2. **Uniqueness:** Enforce `(source, eventType)` uniqueness for active routes (§11).
3. **Soft vs hard delete:** If soft delete, `isActive` false and optional `deletedAt`; GET by id may return 404 or archived per product choice—document consistently.
4. **Validation on write:** `destinationUrl` must be valid URL; `method` must be allowed set; `transformationRules` values must be non-empty strings (paths); refs must match pattern `[A-Z0-9_]+` for env keys.
5. **Secrets:** `secretRef` / `tokenRef` / `valueRef` store names only, not values.

---

## 21. Observability

Local development and future production deployments share the same **instrumentation contract**: OpenTelemetry for traces and metrics, structured logging correlated to `traceId` and `eventId`, and export to backends. The **local** backends are defined in §22.

### 21.1 OpenTelemetry baseline

- Use **OpenTelemetry** Node SDK with:
  - **TracerProvider** for distributed tracing.
  - **MeterProvider** for metrics (Prometheus exporter in dev; production may differ).
- Propagate context across async boundaries (HTTP handler → SQS send; SQS receive → transform → outbound HTTP).
- Map business `traceId` (§8, §10) to span attributes so Loki/Grafana queries can join logs and traces without ambiguity.

### 21.2 Tracing

Instrument the following spans (names are normative for implementation; adjust only if framework conventions require a prefix):

| Span name (logical) | Component | Parent | Required attributes |
|---------------------|-----------|--------|---------------------|
| `webhook.http.intake` | API | HTTP server root | `http.method`, `http.route`, `source` |
| `webhook.route.resolve` | API | intake | `source`, `eventType`, `route.configuration.id` (if matched) |
| `webhook.verify.inbound` | API | intake | `verification.type` (`none` \| `hmac_sha256`) — **no** secret values |
| `webhook.sqs.enqueue` | API | intake | `messaging.system=aws_sqs`, `messaging.destination.name` (queue name or URL host) |
| `webhook.worker.poll` | Worker | consumer loop | batch size |
| `webhook.worker.process_message` | Worker | poll | `eventId`, `source`, `eventType`, `routeConfigurationId` |
| `webhook.transform.mapping` | Worker | process_message | output key count; **not** full payload by default |
| `webhook.http.delegate` | Worker | process_message | `http.url` (sanitize query if sensitive), `http.method`, `net.peer.name` |

**Correlation:** Every span must support lookup by **`traceId`** (W3C trace id or aligned custom attribute `webhook.trace_id` = business trace id), **`eventId`**, **`source`**, **`eventType`**, **`routeConfigurationId`** when known. Intake creates or continues the trace; `traceId` in JSON body/SQS message must be attached as attributes on `webhook.worker.process_message` and children.

### 21.3 Metrics

Expose the following **instrument names** (Prometheus-compatible names after OTel mapping; exact naming may follow OTel semantic conventions with `webhook.` prefix):

| Metric | Type | Description |
|--------|------|-------------|
| `webhook.events.received.total` | counter | Valid intake requests that reached handler (before route match). |
| `webhook.events.rejected.total` | counter | Rejected at validation, verification, or no route (subset may be labeled by `reason`). |
| `webhook.events.enqueued.total` | counter | Successful SQS `SendMessage` after 202 path. |
| `webhook.worker.processed.total` | counter | Messages successfully delegated (2xx) and deleted from SQS. |
| `webhook.worker.failed.total` | counter | Poison, delegation failure, or non-deleted processing failure. |
| `webhook.delegation.success.total` | counter | Outbound HTTP 2xx (alias or duplicate of processed if single exit). |
| `webhook.delegation.failure.total` | counter | Outbound non-2xx or transport error. |
| `webhook.processing.latency.ms` | histogram | Worker end-to-end for one message (receive → delete), excluding queue wait time if measurable separately. |
| `webhook.delegation.latency.ms` | histogram | Outbound HTTP client duration only. |
| `webhook.routes.active` | up/down counter or gauge | Count of `isActive=true` configurations (refreshed on CRUD or periodic poll). |

Histograms must use bounded buckets suitable for HTTP (e.g. 5ms–30s).

### 21.4 Logging

- **Structured logs** (JSON): `level`, `message`, `timestamp`, `service.name`, `service.instance.id` (optional).
- Include **`eventId`** and **`traceId`** on every log line where applicable (intake, worker, delegation outcome).
- **Worker lifecycle:** log receive (batch size), per-message start, transform complete, delegation start/end with **status class** (not full response body from destination unless explicitly allowed and scrubbed).
- **Delegation result:** log HTTP status, duration, destination host; **never** log `Authorization`, `X-Api-Key`, or resolved token values; **never** log raw HMAC secrets or verification header raw values.
- **Error logs:** stack traces on server/worker only; include `eventId`/`traceId` for support.

### 21.5 Local stack alignment

The following backends are **required** for local end-to-end observability (see §22 for orchestration):

| Backend | Role |
|---------|------|
| **Tempo** | Trace storage; Grafana datasource for trace queries. |
| **Loki** | Log aggregation; label with `service`, `trace_id` where possible. |
| **Prometheus** | Scrapes OTel Prometheus exporter or Collector `/metrics`. |
| **Grafana** | Dashboards: RED on HTTP and worker, trace-to-log correlation. |
| **OpenTelemetry Collector** (optional) | Single egress for traces/metrics/logs from API and worker processes; can receive OTLP and fan out to Tempo/Prometheus. |

---

## 22. Local Development and Observability Stack

### 22.1 Purpose

Provide a **Docker Compose–based local simulation** of the service ecosystem so developers can run `webhook-ms` API, worker, and observability backends on one machine with realistic traces, metrics, and logs. This section defines **expectations and roles**, not concrete YAML. **`docker-compose.yml`, Grafana datasources, Prometheus scrape configs, and Collector pipelines are implementation artifacts** produced after this spec.

### 22.2 Composition expectations

| Component | Role in local dev |
|-----------|-------------------|
| **webhook-ms API** | Either a **container** built from the service Dockerfile or **`npm run dev` on the host** attached to the same Docker network as backends. Must expose HTTP port for webhooks and CRUD; must export OTLP or Prometheus metrics per §21. |
| **webhook-ms worker** | Either a **container** (second service) or **host process** with AWS credentials and `SQS_QUEUE_URL` pointing at real AWS SQS or a localstack SQS if the implementation chooses (localstack is **not** mandated by this spec). Must export OTel to the same backends as API. |
| **Tempo** | Receives traces (OTLP gRPC/HTTP or via Collector); Grafana explores traces for intake → worker → delegation. |
| **Loki** | Centralizes structured JSON logs from API/worker (Promtail or Docker logging driver → Loki is an implementation detail). |
| **Prometheus** | Scrapes metric endpoints from API/worker or from Collector. |
| **Grafana** | Provisions datasources: Tempo, Loki, Prometheus; dashboards for §21 metrics and trace views. |
| **OpenTelemetry Collector** (optional) | Receives OTLP from API and worker; exports to Tempo, Prometheus remote write, or logging exporter; reduces per-process exporter configuration. |

### 22.3 Network and credentials

- Services must share a Docker **network** name agreed in implementation (e.g. `webhook-ms-net`) so Grafana reaches Tempo/Prometheus/Loki by DNS name.
- **AWS SQS** in local dev typically uses developer IAM credentials via `~/.aws` or env vars; the Compose file does not replace AWS authentication.
- **Not** part of this spec: exact image tags, volume paths, or resource limits—those belong in the repository’s Compose and Helm charts later.

### 22.4 Production parity

Instrumentation code paths should remain the same in production; only **exporters and endpoints** change (e.g. managed Grafana Cloud, ADOT Collector, or vendor backends). §21 remains the contract.

---

## 23. Proposed Project Structure

Modular **layered** layout under `src/`. Names reflect **Clean/Hexagonal** boundaries: domain pure, application orchestrates use cases, infra implements ports, presentation adapts HTTP, validation holds schemas.

```
webhook-ms/
├── src/
│   ├── domain/
│   │   ├── entities/
│   │   │   ├── webhook-route-configuration.ts    # WebhookRouteConfiguration aggregate fields
│   │   │   └── webhook-event-message.ts          # SQS message shape (§10)
│   │   ├── contracts/
│   │   │   ├── queue-producer.ts                 # port: enqueue normalized message
│   │   │   ├── route-repository.ts               # port: CRUD + find by source+eventType
│   │   │   ├── outbound-http-client.ts           # port: delegate with auth abstraction
│   │   │   └── clock.ts                         # testable time
│   │   └── errors/
│   │       └── domain-errors.ts                  # RouteNotFound, VerificationFailed, etc.
│   ├── application/
│   │   └── use-cases/
│   │       ├── intake-webhook.ts                 # match route, verify, build message, enqueue
│   │       ├── enqueue-webhook-event.ts          # optional split: SQS send + metrics
│   │       ├── list-webhook-routes.ts
│   │       ├── create-webhook-route.ts
│   │       ├── get-webhook-route.ts
│   │       ├── update-webhook-route.ts
│   │       ├── delete-webhook-route.ts
│   │       └── worker-process-message.ts         # load route, transform, delegate, outcome
│   ├── infra/
│   │   ├── config/
│   │   │   └── env.ts                            # typed env, queue URL, OTel endpoints
│   │   ├── observability/
│   │   │   ├── otel.ts                           # TracerProvider, MeterProvider, resource attrs
│   │   │   ├── metrics.ts                        # thin wrappers registering §21 instruments
│   │   │   └── logging.ts                        # pino/winston + trace context injection
│   │   ├── persistence/
│   │   │   ├── route-repository.impl.ts          # implements domain port (Postgres/SQLite/etc.)
│   │   │   └── migrations/                       # if SQL
│   │   ├── queue/
│   │   │   ├── sqs-queue-producer.ts
│   │   │   └── sqs-worker-poller.ts              # receive loop, visibility, delete
│   │   └── http/
│   │       ├── server.ts                         # framework-specific server factory
│   │       └── outbound-delegation-client.ts     # fetch/axios with OTel HTTP instrumentation
│   ├── presentation/
│   │   └── http/
│   │       ├── routes/
│   │       │   ├── webhook.routes.ts             # POST /webhooks/:source
│   │       │   └── webhook-routes.routes.ts      # CRUD /webhook-routes
│   │       ├── controllers/
│   │       │   ├── webhook.controller.ts
│   │       │   └── webhook-routes.controller.ts
│   │       └── middlewares/
│   │           ├── raw-body.ts                   # preserve raw bytes for HMAC
│   │           ├── trace-context.ts              # x-trace-id ↔ OTel context
│   │           └── error-handler.ts
│   ├── validation/
│   │   ├── intake/
│   │   │   └── intake-body.schema.ts             # zod/io-ts: eventType, payload
│   │   └── webhook-routes/
│   │       └── webhook-route-configuration.schema.ts
│   └── main/
│       ├── api.bootstrap.ts                      # wire deps, start HTTP server
│       └── worker.bootstrap.ts                   # wire deps, start poll loop
├── terraform/
├── docker/
│   └── Dockerfile                                # multi-stage API/worker image(s)
├── docker-compose.observability.yml              # implementation artifact (see §22)
└── tests/
    ├── unit/
    ├── integration/
    └── contract/
```

**Responsibility summary:**

| Area | Responsibility |
|------|----------------|
| `domain/entities` | Types and invariants for configuration and queue message; no framework imports. |
| `domain/contracts` | Ports (interfaces) for persistence, queue, HTTP delegation. |
| `application/use-cases` | Orchestration only; calls ports; records OTel spans via injected abstractions or wrappers. |
| `infra/*` | Adapters: SQS, DB, outbound HTTP, OTel SDK setup, env. |
| `presentation/http` | Fastify/Express routes, controllers, middleware (raw body, errors, trace). |
| `validation` | Request DTO validation; shared with OpenAPI codegen if used. |
| `main` | Composition root: construct infra, inject into use cases, start processes. |

Worker may share the same image with `CMD` targeting `worker.bootstrap.ts` or a separate build target; both must import `infra/observability` for identical resource attributes with `service.name` differing (`webhook-ms-api` vs `webhook-ms-worker`) or via env.

---

## 24. Security Considerations

| Topic | Requirement |
|-------|---------------|
| Inbound auth | Out of scope; enforced at API Gateway. |
| Verification | HMAC validates integrity and authenticity of body (§14); not encryption. |
| Secrets | Env-based refs; never log; restrict file/env access on worker host. |
| TLS | HTTPS for outbound delegation. |
| SSRF | Optionally block or warn on `destinationUrl` pointing to private IPs—implementation choice for V1.5+. |
| Observability | No secrets in span attributes, metric labels, or log fields (§21.4). |

---

## 25. Infrastructure Considerations

### 25.1 Terraform-managed resources (V1)

| Resource | Purpose |
|----------|---------|
| `aws_sqs_queue` (primary) | Intake → worker buffer |
| `aws_sqs_queue` (DLQ) | Failed / poison messages |
| Redrive policy | Link primary queue to DLQ with `maxReceiveCount` (e.g. 5) |
| Queue policy | Allow producer account/service to `SendMessage`; allow worker credentials to `ReceiveMessage`, `DeleteMessage`, `ChangeMessageVisibility` |

### 25.2 Queue parameters

| Attribute | Typical value |
|-----------|----------------|
| Visibility timeout | ≥ worker worst-case processing time |
| Long polling | Consumer-side `WaitTimeSeconds` (not a queue attribute) |
| Message retention | Default or per compliance (e.g. 14 days) |

### 25.3 Persistence for route configurations

| Item | Specification |
|------|----------------|
| V1 | Application **must** persist routes durably (survive restarts). Implementation may use RDS, DynamoDB, or embedded DB in dev; **Terraform** may initially omit DB and only provision SQS; **production** should converge on managed persistence (e.g. `aws_db_instance`, `aws_dynamodb_table`) with backups and encryption at rest. |
| Migration | Schema migrations are an implementation concern; `infra/persistence/migrations` in §23 applies. |

### 25.4 Future

- IAM roles with least privilege for API vs worker.
- AWS Secrets Manager / SSM Parameter Store for secret resolution instead of raw env vars.
- VPC endpoints for SQS from private subnets.
- Terraform modules for observability in cloud (managed Grafana, AMP, X-Ray) if product standardizes.

---

## 26. Edge Cases

| Case | Behavior |
|------|----------|
| Duplicate POST with same body | Two distinct `eventId`s unless idempotency is added later; two queue messages. |
| Route deleted after enqueue | Worker may fail to load config; treat as failure, retry, eventually DLQ. |
| Destination returns 204 | Treat as success (2xx). |
| Destination slow | Respect timeout; fail → retry. |
| Clock skew | `receivedAt` is server time; no client trust. |
| Empty `payload` | Allowed if schema allows; transformation may yield empty object. |
| OTel backend down | Process must still handle webhooks; exporter failure should not block intake (use batch processor + error logging). |

---

## 27. Assumptions

1. Inbound authentication is performed by API Gateway (or equivalent) before traffic reaches `webhook-ms`.
2. Sources send JSON with `Content-Type: application/json`.
3. Environment variables for refs are set in API process (verification) and worker process (outbound auth).
4. Local worker has network access to AWS SQS and to public/internal destination URLs per deployment.
5. Single AWS region for SQS in V1 unless stated otherwise.
6. Developers running Docker Compose have sufficient resources for Tempo/Loki/Prometheus/Grafana concurrently with API and worker.

---

## 28. Future Improvements

| Item | Description |
|------|-------------|
| Idempotency | `Idempotency-Key` header deduplicating intake within TTL. |
| Replay | Admin API to requeue from DLQ by `eventId`. |
| Rich routing | Conditional rules, multiple destinations, fan-out. |
| Lambda/ECS worker | Managed worker replacing local process. |
| Secret backends | SSM/Secrets Manager integration. |
| Additional verification | RSA signatures, timestamp tolerance, IP allowlists. |
| Non-JSON payloads | Binary or XML sources with distinct transformation. |
| Advanced transforms | JSONata, WASM, or signed remote transforms—replacing or extending V1 mapping (§12). |

---

## Appendix A — OpenAPI alignment notes

- Paths: `/webhooks/{source}`, `/webhook-routes`, `/webhook-routes/{id}`.
- Schemas: map §9 to OpenAPI components; discriminated unions for `inboundVerification` and `destinationAuth`.
- Security schemes: **none** for inbound API in this service; document external gateway auth separately.

---

## Appendix B — Environment variables (illustrative)

| Variable | Used by | Purpose |
|----------|---------|---------|
| `AWS_REGION` | API, worker | SQS region |
| `SQS_QUEUE_URL` | API, worker | Primary queue URL |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | API, worker | OTLP endpoint (Collector or backend) |
| `OTEL_SERVICE_NAME` | API, worker | `webhook-ms-api` / `webhook-ms-worker` |
| `SHOPIFY_SECRET` | API | Example `secretRef` for HMAC |
| `CRM_WEBHOOK_TOKEN` | Worker | Example `tokenRef` |

---

*End of specification.*
