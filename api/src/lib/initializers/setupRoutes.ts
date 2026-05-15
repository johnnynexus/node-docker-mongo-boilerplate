import type { Express } from "express";
import routes from "../../routes/index.js";
import type { AppConfig } from "../config.js";

export const setupRoutes = (app: Express, config: AppConfig): void => {
    const router = routes(config);
    app.use(config.api.prefix, router);
};
