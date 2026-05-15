import type { Express } from "express";
import { errorHandler, notFoundHandler } from "../../middleware/errorHandler.js";

export const setupErrorHandler = (app: Express): void => {
    app.use(notFoundHandler);
    app.use(errorHandler);
};
