import type { Metrics } from "@domain/contracts";

/** TODO: bridge to OpenTelemetry Meter / Prometheus exporter. */
export class NoopMetrics implements Metrics {
  increment(_name: string, _value?: number, _labels?: Record<string, string>): void {
    // TODO
  }

  recordHistogram(_name: string, _valueMs: number, _labels?: Record<string, string>): void {
    // TODO
  }

  setGauge(_name: string, _value: number, _labels?: Record<string, string>): void {
    // TODO
  }
}
