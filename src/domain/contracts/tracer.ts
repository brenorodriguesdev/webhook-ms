export type SpanAttributes = Readonly<Record<string, string | number | boolean>>;

/** Minimal tracer port for spans around intake, enqueue, worker, delegate. */
export interface Tracer {
  startSpan(name: string, attributes?: SpanAttributes): Span;
  getTraceContext(): TraceContext | undefined;
}

export interface TraceContext {
  readonly traceId: string;
}

export interface Span {
  setAttribute(key: string, value: string | number | boolean): void;
  end(): void;
}
