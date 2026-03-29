// # src/main/config/runtime-config.ts
import { loadApiEnv, loadWorkerEnv, type AppEnv } from "@infra/config/env";

export type ProcessKind = "api" | "worker";

/** Composition-root view of environment after load. */
export type RuntimeConfig = AppEnv & {
  readonly processKind: ProcessKind;
};

export function loadRuntimeConfig(kind: ProcessKind): RuntimeConfig {
  const base = kind === "api" ? loadApiEnv() : loadWorkerEnv();
  return { ...base, processKind: kind };
}
