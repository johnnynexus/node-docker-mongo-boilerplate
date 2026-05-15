import express, { type Router } from "express";
import { defaultRoutes } from "./defaults.js";
import { userRoutes } from "./userRouter.js";
import type { AppConfig } from "../lib/config.js";

export default (config: AppConfig): Router => {
    const router = express.Router();

    if (config.routes.user) {
        userRoutes(router);
    }

    if (config.routes.default) {
        defaultRoutes(router);
    }

    return router;
};
