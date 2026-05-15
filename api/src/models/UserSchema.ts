import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const NAME_RE = /^[A-Za-z'\- ]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const nameField = (label: string) => ({
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
    validate: {
        validator: (v: string) => NAME_RE.test(v),
        message: (props: { value: string }) => `${props.value} is not a valid ${label}`,
    },
});

const UserSchema = new Schema(
    {
        name: {
            first: nameField("first name"),
            last: nameField("last name"),
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            validate: {
                validator: (v: string) => EMAIL_RE.test(v),
                message: (props: { value: string }) => `${props.value} is not a valid email address`,
            },
        },
        active: { type: Boolean, default: true },
        banned: { type: Boolean, default: false },
        locale: String,
        _internal: { type: Object, select: false },
        _tags: { type: [Schema.Types.Mixed], select: false },
    },
    { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof UserSchema>;

export const User: Model<UserDoc> = mongoose.model<UserDoc>("User", UserSchema);
