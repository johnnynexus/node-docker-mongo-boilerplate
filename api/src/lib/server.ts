import express from "express";
import mongoose from "mongoose";
import type { Server } from "node:http";
import config from "./config.js";
import { logger } from "./logger.js";
import { initializeApp } from "./initializers/index.js";
import { requestLogger } from "../middleware/requestLogger.js";

export const startServer = async (): Promise<Server> => {
    const app = express();
    const port = config.port;

    app.use(requestLogger);
    app.use(express.json({ limit: "100kb" }));

    await initializeApp(app, config);

    const server = app.listen(port, () => {
        logger.info({ port }, "server listening");
    });

    server.on("error", (err) => {
        logger.fatal({ err }, "server listen error");
        process.exit(1);
    });

    const shutdown = (signal: NodeJS.Signals): void => {
        logger.info({ signal }, "shutdown signal received");
        server.close(async () => {
            try {
                await mongoose.disconnect();
                logger.info("clean shutdown");
                process.exit(0);
            } catch (err) {
                logger.error({ err }, "shutdown error");
                process.exit(1);
            }
        });
        setTimeout(() => process.exit(1), 10_000).unref();
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));

    process.on("unhandledRejection", (reason) => {
        logger.error({ reason }, "unhandledRejection");
    });
    process.on("uncaughtException", (err) => {
        logger.fatal({ err }, "uncaughtException");
        process.exit(1);
    });

    return server;
};
