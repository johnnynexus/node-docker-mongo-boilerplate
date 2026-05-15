const num = (v: string | undefined, d: number): number => (v ? Number(v) : d);
const csv = (v: string | undefined): string[] | null =>
    v ? v.split(",").map((s) => s.trim()).filter(Boolean) : null;

export interface MongoConfig {
    protocol: string | undefined;
    username: string | undefined;
    password: string | undefined;
    database: string | undefined;
    url: string | undefined;
}

export interface SecurityConfig {
    trustProxy: number;
    corsOrigin: string[] | boolean;
    rateLimit: {
        windowMs: number;
        max: number;
    };
}

export interface AppConfig {
    env: string;
    port: number;
    api: { prefix: string };
    routes: { default: boolean; user: boolean };
    mongo: MongoConfig;
    security: SecurityConfig;
}

const config: AppConfig = {
    env: process.env.NODE_ENV ?? "development",
    port: num(process.env.PORT, 3000),

    api: {
        prefix: "/api/v1",
    },

    routes: {
        default: true,
        user: true,
    },

    mongo: {
        protocol: process.env.MONGO_PROTOCOL,
        username: process.env.MONGO_USERNAME,
        password: process.env.MONGO_PASSWORD,
        database: process.env.MONGO_DB_NAME,
        url: process.env.MONGO_URL,
    },

    security: {
        trustProxy: num(process.env.TRUST_PROXY, 1),
        corsOrigin: csv(process.env.CORS_ORIGIN) ?? true,
        rateLimit: {
            windowMs: num(process.env.RATE_LIMIT_WINDOW_MS, 60_000),
            max: num(process.env.RATE_LIMIT_MAX, 100),
        },
    },
};

export default config;
