import { z } from "zod";
import mongoose from "mongoose";

const objectId = z.string().refine((v) => mongoose.Types.ObjectId.isValid(v), {
    message: "Invalid ObjectId",
});

const nameToken = z.string().trim().min(1).max(100).regex(/^[A-Za-z'\- ]+$/);

export const userIdParams = z.object({
    _id: objectId,
});

export const createUserBody = z
    .object({
        name: z.object({
            first: nameToken,
            last: nameToken,
        }),
        email: z.email().trim().toLowerCase(),
        active: z.boolean().optional(),
        banned: z.boolean().optional(),
        locale: z.string().max(20).optional(),
    })
    .strict();

export const updateUserBody = z
    .object({
        name: z
            .object({
                first: nameToken.optional(),
                last: nameToken.optional(),
            })
            .partial()
            .optional(),
        email: z.email().trim().toLowerCase().optional(),
        active: z.boolean().optional(),
        banned: z.boolean().optional(),
        locale: z.string().max(20).optional(),
    })
    .strict()
    .refine((v) => Object.keys(v).length > 0, {
        message: "At least one field required",
    });

export type UserIdParams = z.infer<typeof userIdParams>;
export type CreateUserBody = z.infer<typeof createUserBody>;
export type UpdateUserBody = z.infer<typeof updateUserBody>;
