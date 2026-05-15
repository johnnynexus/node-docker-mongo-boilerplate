import { pinoHttp } from "pino-http";
import { randomUUID } from "node:crypto";
import { logger } from "../lib/logger.js";

export const requestLogger = pinoHttp({
    logger,
    genReqId: (req, res) => {
        const header = req.headers["x-request-id"];
        const id = (Array.isArray(header) ? header[0] : header) || randomUUID();
        res.setHeader("x-request-id", id);
        return id;
    },
    customLogLevel: (_req, res, err) => {
        if (err || res.statusCode >= 500) return "error";
        if (res.statusCode >= 400) return "warn";
        return "info";
    },
    serializers: {
        req: (req) => ({ id: req.id, method: req.method, url: req.url }),
        res: (res) => ({ statusCode: res.statusCode }),
    },
});
