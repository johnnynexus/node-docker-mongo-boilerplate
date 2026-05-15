import type { Request, Response, NextFunction, RequestHandler } from "express";
import { ZodError, type ZodType } from "zod";
import { PayloadError } from "../errors/index.js";

export interface ValidationSchemas {
    body?: ZodType;
    params?: ZodType;
    query?: ZodType;
}

export const validate =
    (schemas: ValidationSchemas, service: string | null = null): RequestHandler =>
    (req: Request, _res: Response, next: NextFunction) => {
        try {
            if (schemas.body) req.body = schemas.body.parse(req.body);
            if (schemas.params) {
                Object.assign(req.params, schemas.params.parse(req.params));
            }
            if (schemas.query) {
                Object.assign(req.query, schemas.query.parse(req.query));
            }
            next();
        } catch (err) {
            if (err instanceof ZodError) {
                const messages = err.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
                const keys = err.issues.map((i) => i.path.join(".")).filter(Boolean);
                return next(new PayloadError(keys, messages, service));
            }
            next(err);
        }
    };
