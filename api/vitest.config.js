import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        globals: true,
        include: ["test/**/*.test.ts", "src/**/*.test.ts"],
        coverage: {
            reporter: ["text", "lcov"],
            include: ["src/**/*.ts"],
            exclude: ["src/index.ts"],
        },
    },
});
