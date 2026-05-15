import mongoose from "mongoose";
import { logger } from "../logger.js";
import type { AppConfig } from "../config.js";

export const setupMongo = async ({ mongo }: AppConfig): Promise<void> => {
    const { protocol, username, password, database, url } = mongo;

    if (!protocol || !username || !password || !database || !url) {
        throw new Error("Missing required MONGO_* env vars");
    }

    const connectionUri = `${protocol}${username}:${encodeURIComponent(password)}@${url}/${database}?authSource=admin`;
    const safeUri = `${protocol}${username}:***@${url}/${database}?authSource=admin`;

    logger.info({ uri: safeUri }, "connecting mongo");

    await mongoose.connect(connectionUri, {
        serverSelectionTimeoutMS: 5000,
    });

    mongoose.connection.on("error", (err) => logger.error({ err }, "mongo connection error"));
    mongoose.connection.on("disconnected", () => logger.warn("mongo disconnected"));
};
