import type { ErrorRequestHandler, RequestHandler } from "express";
import mongoose from "mongoose";
import { BaseError, PayloadError, NotFoundError, InternalError } from "../errors/index.js";

interface MongoDuplicateKeyError extends Error {
    code: number;
    keyPattern?: Record<string, unknown>;
    keyValue?: Record<string, unknown>;
}

const isDuplicateKeyError = (err: unknown): err is MongoDuplicateKeyError =>
    typeof err === "object" && err !== null && (err as { code?: number }).code === 11000;

const mapMongooseError = (err: unknown, service: string | null): BaseError | null => {
    if (isDuplicateKeyError(err)) {
        const key = Object.keys(err.keyPattern ?? {})[0] ?? "unknown";
        const value = err.keyValue?.[key];
        return new PayloadError(key, [`Duplicate value for ${key}: ${String(value)}`], service);
    }
    if (err instanceof mongoose.Error.ValidationError) {
        const keys = Object.keys(err.errors);
        const messages = Object.values(err.errors).map((e) => e.message);
        return new PayloadError(keys, messages, service);
    }
    if (err instanceof mongoose.Error.CastError) {
        return new PayloadError(err.path, [`Invalid value for ${err.path}`], service);
    }
    return null;
};

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
    const service =
        (err as BaseError)?.service ?? req.baseUrl?.split("/").filter(Boolean).pop() ?? null;

    let mapped: BaseError;
    if (err instanceof BaseError) {
        mapped = err;
    } else {
        mapped =
            mapMongooseError(err, service) ??
            new InternalError(
                (err as Error)?.message ?? "Internal server error",
                service
            );
    }

    if (mapped.code >= 500) {
        const log = (req as unknown as { log?: { error: (...args: unknown[]) => void } }).log;
        (log ?? console).error({ err, path: req.path, method: req.method }, "request failed");
    }

    res.status(mapped.code).json(mapped.toJSON());
};

export const notFoundHandler: RequestHandler = (req, _res, next) => {
    next(new NotFoundError(`${req.method} ${req.originalUrl} not found`));
};
