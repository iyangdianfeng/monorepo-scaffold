/**
 * Simple logger utility for gen-openapi CLI
 */

type LogLevel = "info" | "warn" | "error" | "success" | "debug";

interface LoggerOptions {
  verbose?: boolean;
}

class Logger {
  private verbose: boolean;

  constructor(options: LoggerOptions = {}) {
    this.verbose = options.verbose ?? false;
  }

  private formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString();
    const prefix = this.getPrefix(level);
    return `${prefix} ${message}`;
  }

  private getPrefix(level: LogLevel): string {
    switch (level) {
      case "info":
        return "ℹ️";
      case "warn":
        return "⚠️";
      case "error":
        return "❌";
      case "success":
        return "✅";
      case "debug":
        return "🔍";
    }
  }

  info(message: string): void {
    console.log(this.formatMessage("info", message));
  }

  warn(message: string): void {
    console.warn(this.formatMessage("warn", message));
  }

  error(message: string, error?: Error): void {
    console.error(this.formatMessage("error", message));
    if (error && this.verbose) {
      console.error(error);
    }
  }

  success(message: string): void {
    console.log(this.formatMessage("success", message));
  }

  debug(message: string): void {
    if (this.verbose) {
      console.log(this.formatMessage("debug", message));
    }
  }

  setVerbose(verbose: boolean): void {
    this.verbose = verbose;
  }
}

export const logger = new Logger();
export type { LogLevel, LoggerOptions };
