import { describe, it, expect } from "vitest";
import { PayloadError, NotFoundError, InternalError } from "../src/errors/index.js";

describe("Errors", () => {
    it("PayloadError serializes 400 with key + service", () => {
        const err = new PayloadError("email", ["bad email"], "user");
        expect(err).toBeInstanceOf(Error);
        const json = err.toJSON();
        expect(json.error.code).toBe(400);
        expect(json.error.type).toBe("payload");
        expect(json.error.key).toBe("email");
        expect(json.error.service).toBe("user");
        expect(json.error.messages).toEqual(["bad email"]);
    });

    it("NotFoundError serializes 404", () => {
        const err = new NotFoundError("nope", "user");
        expect(err.toJSON().error.code).toBe(404);
    });

    it("InternalError defaults message", () => {
        const err = new InternalError();
        expect(err.toJSON().error.code).toBe(500);
        expect(err.toJSON().error.messages).toEqual(["Internal server error"]);
    });
});
