// # tests/helpers/metrics/recording-metrics.ts
import type { Metrics } from "@domain/contracts";

export type MetricEvent = {
  readonly kind: "increment" | "histogram" | "gauge";
  readonly name: string;
  readonly value?: number;
  readonly labels?: Record<string, string>;
};

export class RecordingMetrics implements Metrics {
  readonly events: MetricEvent[] = [];

  increment(name: string, value = 1, labels?: Record<string, string>): void {
    this.events.push({ kind: "increment", name, value, labels });
  }

  recordHistogram(name: string, valueMs: number, labels?: Record<string, string>): void {
    this.events.push({ kind: "histogram", name, value: valueMs, labels });
  }

  setGauge(name: string, value: number, labels?: Record<string, string>): void {
    this.events.push({ kind: "gauge", name, value, labels });
  }
}
