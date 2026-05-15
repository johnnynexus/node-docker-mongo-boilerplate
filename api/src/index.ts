import { startServer } from "./lib/server.js";
import { logger } from "./lib/logger.js";

startServer().catch((err) => {
    logger.fatal({ err }, "failed to start server");
    process.exit(1);
});
