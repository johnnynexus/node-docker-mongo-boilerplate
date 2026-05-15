import { pino, type Logger } from "pino";

const isDev = process.env.NODE_ENV !== "production";

export const logger: Logger = pino({
    level: process.env.LOG_LEVEL ?? (isDev ? "debug" : "info"),
    redact: {
        paths: ["req.headers.authorization", "req.headers.cookie", "*.password", "*.token"],
        censor: "[redacted]",
    },
    ...(isDev
        ? {
              transport: {
                  target: "pino/file",
                  options: { destination: 1 },
              },
          }
        : {}),
});
