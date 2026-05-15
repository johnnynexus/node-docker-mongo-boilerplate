export type ErrorType = "payload" | "not_found" | "internal";

export interface SerializedError {
    error: {
        type: ErrorType;
        code: number;
        messages: string[];
        key: string | string[] | null;
        service: string | null;
        timestamp: number;
    };
}

export interface BaseErrorOptions {
    service?: string | null;
    key?: string | string[] | null;
}

export class BaseError extends Error {
    public readonly type: ErrorType;
    public readonly code: number;
    public readonly service: string | null;
    public readonly key: string | string[] | null;
    public readonly messages: string[];
    public readonly timestamp: number;

    constructor(
        type: ErrorType,
        code: number,
        messages: string | string[],
        { service = null, key = null }: BaseErrorOptions = {}
    ) {
        super(Array.isArray(messages) ? messages.join("; ") : messages);
        this.name = this.constructor.name;
        this.type = type;
        this.code = code;
        this.service = service;
        this.key = key;
        this.messages = Array.isArray(messages) ? messages : [messages];
        this.timestamp = Date.now();
        Error.captureStackTrace?.(this, this.constructor);
    }

    toJSON(): SerializedError {
        return {
            error: {
                type: this.type,
                code: this.code,
                messages: this.messages,
                key: this.key,
                service: this.service,
                timestamp: this.timestamp,
            },
        };
    }
}

export class PayloadError extends BaseError {
    constructor(key: string | string[], messages: string | string[], service: string | null = null) {
        super("payload", 400, messages, { service, key });
    }
}

export class NotFoundError extends BaseError {
    constructor(messages: string | string[] = "Not found", service: string | null = null) {
        super("not_found", 404, messages, { service });
    }
}

export class InternalError extends BaseError {
    constructor(
        messages: string | string[] = "Internal server error",
        service: string | null = null
    ) {
        super("internal", 500, messages, { service });
    }
}
