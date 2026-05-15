import { describe, it, expect } from "vitest";
import { createUserBody, updateUserBody, userIdParams } from "../src/routes/schemas/userSchemas.js";

describe("userSchemas", () => {
    it("accepts valid create body", () => {
        const r = createUserBody.parse({
            name: { first: "Jane", last: "Doe" },
            email: "JANE@example.com",
        });
        expect(r.email).toBe("jane@example.com");
    });

    it("rejects unknown fields on create (strict)", () => {
        expect(() =>
            createUserBody.parse({
                name: { first: "A", last: "B" },
                email: "a@b.com",
                isAdmin: true,
            })
        ).toThrow();
    });

    it("rejects empty update body", () => {
        expect(() => updateUserBody.parse({})).toThrow();
    });

    it("rejects invalid ObjectId", () => {
        expect(() => userIdParams.parse({ _id: "not-an-id" })).toThrow();
    });

    it("accepts valid ObjectId", () => {
        const r = userIdParams.parse({ _id: "507f1f77bcf86cd799439011" });
        expect(r._id).toBe("507f1f77bcf86cd799439011");
    });
});
