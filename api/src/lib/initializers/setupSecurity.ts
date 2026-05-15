import type { Express } from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import rateLimit from "express-rate-limit";
import type { AppConfig } from "../config.js";

export const setupSecurity = (app: Express, config: AppConfig): void => {
    app.disable("x-powered-by");
    app.set("trust proxy", config.security.trustProxy);

    app.use(helmet());
    app.use(
        cors({
            origin: config.security.corsOrigin,
            credentials: true,
        })
    );
    app.use(compression());

    const limiter = rateLimit({
        windowMs: config.security.rateLimit.windowMs,
        max: config.security.rateLimit.max,
        standardHeaders: "draft-7",
        legacyHeaders: false,
    });
    app.use(limiter);
};
