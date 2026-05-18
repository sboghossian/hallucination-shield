/**
 * Tiny logger. Replaces console.* per project conventions.
 * In production, swap for a structured logger (pino, etc.).
 */

type Level = "info" | "warn" | "error" | "debug";

const isProd = process.env.NODE_ENV === "production";

function emit(level: Level, msg: string, meta?: Record<string, unknown>): void {
  if (level === "debug" && isProd) return;
  const line = meta
    ? `[${level}] ${msg} ${JSON.stringify(meta)}`
    : `[${level}] ${msg}`;
  // Routed through stderr/stdout deliberately — this is the project's logger.
  if (level === "error" || level === "warn") {
    process.stderr.write(line + "\n");
  } else {
    process.stdout.write(line + "\n");
  }
}

export const logger = {
  info: (msg: string, meta?: Record<string, unknown>) =>
    emit("info", msg, meta),
  warn: (msg: string, meta?: Record<string, unknown>) =>
    emit("warn", msg, meta),
  error: (msg: string, meta?: Record<string, unknown>) =>
    emit("error", msg, meta),
  debug: (msg: string, meta?: Record<string, unknown>) =>
    emit("debug", msg, meta),
};
