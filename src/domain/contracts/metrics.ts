/** Application-level metrics facade (counters, histograms) — no vendor types. */
export interface Metrics {
  increment(name: string, value?: number, labels?: Record<string, string>): void;
  recordHistogram(name: string, valueMs: number, labels?: Record<string, string>): void;
  setGauge(name: string, value: number, labels?: Record<string, string>): void;
}
