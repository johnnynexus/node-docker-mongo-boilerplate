import type { Express } from "express";
import { setupMongo } from "./mongo.js";
import { setupSecurity } from "./setupSecurity.js";
import { setupRoutes } from "./setupRoutes.js";
import { setupErrorHandler } from "./setupErrorHandler.js";
import { logger } from "../logger.js";
import type { AppConfig } from "../config.js";

export const initializeApp = async (app: Express, config: AppConfig): Promise<void> => {
    setupSecurity(app, config);
    logger.info("security middleware attached");

    await setupMongo(config);
    logger.info("mongo connected");

    setupRoutes(app, config);
    logger.info("routes attached");

    setupErrorHandler(app);
    logger.info("error handler attached");
};
