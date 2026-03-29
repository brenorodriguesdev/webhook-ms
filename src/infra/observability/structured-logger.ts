import type { Logger, LogFields } from "@domain/contracts";

/** JSON-oriented logger; TODO: pipe to Loki driver / pino transport. */
export class StructuredLogger implements Logger {
  constructor(private readonly defaultFields: LogFields = {}) {}

  debug(message: string, fields?: LogFields): void {
    this.write("debug", message, fields);
  }

  info(message: string, fields?: LogFields): void {
    this.write("info", message, fields);
  }

  warn(message: string, fields?: LogFields): void {
    this.write("warn", message, fields);
  }

  error(message: string, fields?: LogFields): void {
    this.write("error", message, fields);
  }

  private write(level: string, message: string, fields?: LogFields): void {
    const line = JSON.stringify({
      level,
      message,
      timestamp: new Date().toISOString(),
      ...this.defaultFields,
      ...fields,
    });
    console.log(line);
  }
}
